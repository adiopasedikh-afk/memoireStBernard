<?php
declare(strict_types=1);

function loadEnvironment(): void
{
    $envFile = dirname(__DIR__) . '/.env';
    if (!is_file($envFile) || !is_readable($envFile)) {
        return;
    }

    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        throw new RuntimeException('Unable to read backend environment file.');
    }

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }

        [$name, $value] = explode('=', $line, 2);
        $name = trim($name);
        $value = trim($value);
        if (strlen($value) >= 2 && (($value[0] === '"' && $value[-1] === '"') || ($value[0] === "'" && $value[-1] === "'"))) {
            $value = substr($value, 1, -1);
        }
        if ($name !== '' && getenv($name) === false) {
            putenv($name . '=' . $value);
            $_ENV[$name] = $value;
        }
    }
}

function envValue(string $name, ?string $default = null): ?string
{
    $value = getenv($name);
    return $value === false ? $default : $value;
}

function sendResendEmail(
    string $recipient,
    string $subject,
    string $body,
    string $idempotencyKey
): string {
    $apiKey = trim((string) envValue('RESEND_API_KEY', ''));
    $fromEmail = trim((string) envValue('RESEND_FROM_EMAIL', ''));
    $replyTo = trim((string) envValue('RESEND_REPLY_TO', ''));

    if ($apiKey === '' || !filter_var($fromEmail, FILTER_VALIDATE_EMAIL) || !filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        throw new RuntimeException('The Resend email service is not configured with a valid API key, sender, and reply-to address.');
    }
    if (!filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
        throw new RuntimeException('The member account does not have a valid email address.');
    }
    if (!function_exists('curl_init')) {
        throw new RuntimeException('The PHP cURL extension is required to send Resend emails.');
    }

    $payload = json_encode([
        'from' => 'Association Mémoires de Saint-Bernard <' . $fromEmail . '>',
        'to' => [$recipient],
        'reply_to' => $replyTo,
        'subject' => $subject,
        'text' => $body,
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

    $curl = curl_init('https://api.resend.com/emails');
    if ($curl === false) {
        throw new RuntimeException('Unable to initialize the Resend request.');
    }

    try {
        $configured = curl_setopt_array($curl, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'Idempotency-Key: ' . $idempotencyKey,
            ],
            CURLOPT_POSTFIELDS => $payload,
        ]);
        if (!$configured) {
            throw new RuntimeException('Unable to configure the Resend request.');
        }

        $responseBody = curl_exec($curl);
        $responseStatus = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        if ($responseBody === false) {
            throw new RuntimeException('The Resend request failed: ' . curl_error($curl));
        }
    } finally {
        curl_close($curl);
    }

    $response = json_decode($responseBody, true);
    if ($responseStatus < 200 || $responseStatus >= 300) {
        $providerMessage = is_array($response) && isset($response['message']) && is_string($response['message'])
            ? substr($response['message'], 0, 500)
            : 'No provider details were returned.';
        throw new RuntimeException('Resend rejected the email (HTTP ' . $responseStatus . '): ' . $providerMessage);
    }
    if (!is_array($response) || !isset($response['id']) || !is_string($response['id']) || $response['id'] === '') {
        throw new RuntimeException('Resend returned an invalid success response.');
    }

    return $response['id'];
}

function createAuthActionToken(PDO $pdo, int $userId, string $purpose, int $lifetimeSeconds): string
{
    if (!in_array($purpose, ['email_verification', 'password_reset'], true) || $lifetimeSeconds < 1) {
        throw new InvalidArgumentException('The authentication action token configuration is invalid.');
    }

    $pdo->prepare(
        'UPDATE auth_action_tokens
         SET consumed_at = UTC_TIMESTAMP()
         WHERE user_id = :user_id AND purpose = :purpose AND consumed_at IS NULL'
    )->execute(['user_id' => $userId, 'purpose' => $purpose]);

    $token = bin2hex(random_bytes(32));
    $insert = $pdo->prepare(
        'INSERT INTO auth_action_tokens (user_id, purpose, token_hash, expires_at)
         VALUES (:user_id, :purpose, :token_hash, :expires_at)'
    );
    $insert->execute([
        'user_id' => $userId,
        'purpose' => $purpose,
        'token_hash' => hash('sha256', $token),
        'expires_at' => gmdate('Y-m-d H:i:s', time() + $lifetimeSeconds),
    ]);

    return $token;
}

function buildAuthActionLink(string $path, string $token): string
{
    if (!in_array($path, ['/verify-email', '/reset-password'], true)) {
        throw new InvalidArgumentException('The authentication action path is invalid.');
    }

    $frontendUrl = rtrim(trim((string) envValue('APP_FRONTEND_URL', '')), '/');
    $parts = parse_url($frontendUrl);
    $frontendHost = is_array($parts) ? strtolower((string) ($parts['host'] ?? '')) : '';
    $isLocalFrontend = in_array($frontendHost, ['localhost', '127.0.0.1', '::1'], true);
    if (
        !filter_var($frontendUrl, FILTER_VALIDATE_URL)
        || !is_array($parts)
        || !isset($parts['scheme'], $parts['host'])
        || !in_array(strtolower($parts['scheme']), ['http', 'https'], true)
        || isset($parts['user'])
        || isset($parts['pass'])
        || isset($parts['query'])
        || isset($parts['fragment'])
        || (!$isLocalFrontend && strtolower($parts['scheme']) !== 'https')
    ) {
        throw new RuntimeException('APP_FRONTEND_URL must be an absolute, secure frontend URL.');
    }

    return $frontendUrl . $path . '?' . http_build_query(['token' => $token], '', '&', PHP_QUERY_RFC3986);
}

function sendEmailVerificationLink(PDO $pdo, int $userId, string $email): void
{
    $token = createAuthActionToken($pdo, $userId, 'email_verification', 86400);
    $link = buildAuthActionLink('/verify-email', $token);
    sendResendEmail(
        $email,
        'Confirmez votre adresse e-mail',
        "Bonjour,\n\nPour confirmer votre adresse e-mail et activer votre compte Mémoires de Saint-Bernard, ouvrez ce lien dans les prochaines 24 heures :\n\n"
            . $link
            . "\n\nSi vous n’attendiez pas ce message, vous pouvez l’ignorer.",
        bin2hex(random_bytes(16))
    );
}

function sendPasswordResetLink(PDO $pdo, int $userId, string $email): void
{
    $token = createAuthActionToken($pdo, $userId, 'password_reset', 3600);
    $link = buildAuthActionLink('/reset-password', $token);
    sendResendEmail(
        $email,
        'Réinitialisez votre mot de passe',
        "Bonjour,\n\nUne demande de réinitialisation du mot de passe de votre compte Mémoires de Saint-Bernard a été reçue. Choisissez un nouveau mot de passe dans l’heure en ouvrant ce lien :\n\n"
            . $link
            . "\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez ce message. Votre mot de passe ne sera pas modifié.",
        bin2hex(random_bytes(16))
    );
}

function allowPasswordResetRequest(PDO $pdo, string $email): bool
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $identities = [
        hash('sha256', 'email|' . strtolower($email) . '|ip|' . $ip) => 5,
        hash('sha256', 'ip|' . $ip) => 30,
    ];

    $pdo->prepare(
        'DELETE FROM auth_action_attempts
         WHERE created_at < UTC_TIMESTAMP() - INTERVAL 1 DAY'
    )->execute();

    $countQuery = $pdo->prepare(
        'SELECT COUNT(*) FROM auth_action_attempts
         WHERE action = :action AND identity_hash = :identity_hash
           AND created_at >= UTC_TIMESTAMP() - INTERVAL 15 MINUTE'
    );
    foreach ($identities as $identityHash => $limit) {
        $countQuery->execute(['action' => 'password_reset', 'identity_hash' => $identityHash]);
        if ((int) $countQuery->fetchColumn() >= $limit) {
            return false;
        }
    }

    $insert = $pdo->prepare(
        'INSERT INTO auth_action_attempts (action, identity_hash)
         VALUES (:action, :identity_hash)'
    );
    foreach (array_keys($identities) as $identityHash) {
        $insert->execute(['action' => 'password_reset', 'identity_hash' => $identityHash]);
    }

    return true;
}

function detectBaseUrl(): string
{
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? null;
    $proto = $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? null;
    if (!$proto && isset($_SERVER['HTTP_CF_VISITOR']) && str_contains($_SERVER['HTTP_CF_VISITOR'], 'https')) {
        $proto = 'https';
    }
    if (!$proto) {
        $proto = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    }

    if ($host && !in_array($host, ['localhost:8098', '127.0.0.1:8098', 'localhost', '127.0.0.1'], true)) {
        return 'https://' . $host;
    }

    $envUrl = envValue('APP_BASE_URL');
    if ($envUrl) {
        return rtrim($envUrl, '/');
    }

    return $proto . '://' . ($host ?: '127.0.0.1:8098');
}

function normalizePayloadUrls(mixed $data, string $currentBaseUrl): mixed
{
    if (is_array($data)) {
        foreach ($data as $k => $v) {
            $data[$k] = normalizePayloadUrls($v, $currentBaseUrl);
        }
        return $data;
    }
    if (is_string($data) && str_starts_with($data, 'http://localhost:8098/api/media/')) {
        return $currentBaseUrl . substr($data, strlen('http://localhost:8098'));
    }
    return $data;
}

function sendJson(int $status, array $payload): never
{
    $normalizedPayload = normalizePayloadUrls($payload, detectBaseUrl());
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($normalizedPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function readJsonBody(): array
{
    $body = file_get_contents('php://input');
    if ($body === false || $body === '') {
        sendJson(400, ['error' => 'A JSON request body is required.']);
    }

    try {
        $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        sendJson(400, ['error' => 'The request body must be valid JSON.']);
    }

    if (!is_array($data)) {
        sendJson(400, ['error' => 'The JSON request body must be an object.']);
    }

    return $data;
}

function database(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = envValue('DB_HOST', '127.0.0.1');
    $port = envValue('DB_PORT', '3306');
    $name = envValue('DB_NAME');
    $user = envValue('DB_USER');
    $password = envValue('DB_PASSWORD', '');
    if (!$name || !$user) {
        throw new RuntimeException('Database configuration is incomplete.');
    }

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $name);
    $pdo = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");

    return $pdo;
}

function isOriginAllowed(?string $origin): bool
{
    if ($origin === null) {
        return true;
    }

    $rawAllowed = envValue('APP_ORIGIN', 'http://localhost:3000');
    $allowedOrigins = array_filter(array_map('trim', explode(',', $rawAllowed)));

    foreach ($allowedOrigins as $allowed) {
        if ($origin === $allowed) {
            return true;
        }
    }

    $host = parse_url($origin, PHP_URL_HOST);
    if ($host && (str_ends_with($host, '.vercel.app') || $host === 'localhost' || $host === '127.0.0.1')) {
        return true;
    }

    return false;
}

function configureCorsAndSession(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? null;

    if ($origin !== null && !isOriginAllowed($origin)) {
        sendJson(403, ['error' => 'Origin is not allowed.']);
    }

    if ($origin !== null) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, Authorization, Accept, Origin, X-Requested-With');
        header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
        header('Access-Control-Max-Age: 86400');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }

    $isHttps = envValue('APP_ENV', 'local') === 'production'
        || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');

    $isCrossOrigin = $origin !== null && !str_contains($origin, 'localhost') && !str_contains($origin, '127.0.0.1');
    $sameSite = ($isHttps && $isCrossOrigin) ? 'None' : 'Lax';

    session_name('saint_bernard_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => $sameSite,
    ]);
    session_start();
}

function authenticatedUser(): array
{
    $user = $_SESSION['user'] ?? null;
    if (!is_array($user) || !isset($user['id'], $user['email'], $user['role'])) {
        sendJson(401, ['error' => 'Authentication is required.']);
    }

    $query = database()->prepare('SELECT id, email, role, is_active, auth_version FROM users WHERE id = :id LIMIT 1');
    $query->execute(['id' => $user['id']]);
    $currentUser = $query->fetch();
    if (!$currentUser || !(bool) $currentUser['is_active']) {
        $_SESSION = [];
        session_destroy();
        sendJson(401, ['error' => 'Authentication is required.']);
    }
    if ((int) $currentUser['auth_version'] !== (int) ($_SESSION['auth_version'] ?? 0)) {
        $_SESSION = [];
        session_destroy();
        sendJson(401, ['error' => 'Your session has expired. Please sign in again.']);
    }

    $_SESSION['user'] = [
        'id' => (int) $currentUser['id'],
        'email' => $currentUser['email'],
        'role' => $currentUser['role'],
    ];
    $_SESSION['auth_version'] = (int) $currentUser['auth_version'];

    return $_SESSION['user'];
}

function requireAdmin(): array
{
    $user = authenticatedUser();
    if ($user['role'] !== 'admin') {
        sendJson(403, ['error' => 'Administrator access is required.']);
    }

    return $user;
}

function requireCsrfToken(): void
{
    $expected = $_SESSION['csrf_token'] ?? '';
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($expected) || $expected === '' || !is_string($provided) || !hash_equals($expected, $provided)) {
        sendJson(403, ['error' => 'Invalid CSRF token.']);
    }
}

function requestMethod(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

function requestPath(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    return is_string($path) ? rtrim($path, '/') ?: '/' : '/';
}

function saveUploadedFile(string $field, string $category, bool $allowPdf = false, bool $allowText = false): ?string
{
    $upload = $_FILES[$field] ?? null;
    if ($upload === null || !is_array($upload) || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if (($upload['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
        $uploadError = (int) ($upload['error'] ?? UPLOAD_ERR_UNKNOWN);
        sendJson(400, ['error' => 'The uploaded file could not be received (PHP upload error ' . $uploadError . ').']);
    }
    if (!is_uploaded_file($upload['tmp_name'] ?? '')) {
        sendJson(400, ['error' => 'The uploaded file is not available for secure processing. Please select it again.']);
    }
    if (($upload['size'] ?? 0) < 1 || $upload['size'] > 8 * 1024 * 1024) {
        sendJson(413, ['error' => 'Files must be no larger than 8 MB.']);
    }

    $allowedTypes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];
    if ($allowPdf) {
        $allowedTypes['application/pdf'] = 'pdf';
    }
    if ($allowText) {
        $allowedTypes['text/plain'] = 'txt';
    }

    $mime = null;
    if ($allowPdf && file_get_contents($upload['tmp_name'], false, null, 0, 5) === '%PDF-') {
        $mime = 'application/pdf';
    } elseif ($allowText && is_string($upload['tmp_name']) && mime_content_type($upload['tmp_name']) === 'text/plain') {
        $mime = 'text/plain';
    } else {
        $image = getimagesize($upload['tmp_name']);
        if (is_array($image) && isset($image['mime'])) {
            $mime = $image['mime'];
        }
    }
    if (!is_string($mime) || !isset($allowedTypes[$mime])) {
        sendJson(415, ['error' => 'This file type is not allowed.']);
    }

    $storageDirectory = dirname(__DIR__) . '/storage/uploads/' . $category;
    if (!is_dir($storageDirectory) && !mkdir($storageDirectory, 0750, true) && !is_dir($storageDirectory)) {
        throw new RuntimeException('Unable to create upload directory.');
    }
    $filename = bin2hex(random_bytes(16)) . '.' . $allowedTypes[$mime];
    if (!move_uploaded_file($upload['tmp_name'], $storageDirectory . '/' . $filename)) {
        throw new RuntimeException('Unable to store uploaded file.');
    }

    $baseUrl = rtrim((string) envValue('APP_BASE_URL', ''), '/');
    if ($baseUrl === '') {
        $baseUrl = detectBaseUrl();
    }
    return $baseUrl . '/api/media/' . $category . '/' . $filename;
}

function validateOptionalUrl(mixed $value, string $field): ?string
{
    if ($value === null || $value === '') {
        return null;
    }
    if (!is_string($value) || !filter_var($value, FILTER_VALIDATE_URL)) {
        sendJson(400, ['error' => $field . ' must be a valid absolute URL.']);
    }
    $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
    if (!in_array($scheme, ['http', 'https'], true)) {
        sendJson(400, ['error' => $field . ' must use HTTP or HTTPS.']);
    }
    return $value;
}

function createStripeCheckoutSession(int $amountInCents, string $successUrl, string $cancelUrl, ?string $donorEmail = null): array
{
    $secretKey = (string) envValue('STRIPE_SECRET_KEY', '');
    if ($secretKey === '') {
        throw new RuntimeException('STRIPE_SECRET_KEY is not configured.');
    }

    $form = [
        'mode' => 'payment',
        'payment_method_types[0]' => 'card',
        'line_items[0][price_data][currency]' => 'eur',
        'line_items[0][price_data][product_data][name]' => "Don à l'association Saint-Bernard",
        'line_items[0][price_data][unit_amount]' => (string) $amountInCents,
        'line_items[0][quantity]' => '1',
        'success_url' => $successUrl . (str_contains($successUrl, '?') ? '&session_id=' : '?session_id=') . '{CHECKOUT_SESSION_ID}',
        'cancel_url' => $cancelUrl,
    ];
    if ($donorEmail !== null && $donorEmail !== '') {
        $form['metadata[donor_email]'] = $donorEmail;
        $form['customer_email'] = $donorEmail;
    }
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => [
                'Authorization: Basic ' . base64_encode($secretKey . ':'),
                'Content-Type: application/x-www-form-urlencoded',
                'Accept: application/json',
            ],
            'content' => http_build_query($form),
            'timeout' => 20,
            'ignore_errors' => true,
        ],
    ]);

    set_error_handler(static function (int $severity, string $message): never {
        throw new ErrorException($message, 0, $severity);
    });
    try {
        $response = file_get_contents('https://api.stripe.com/v1/checkout/sessions', false, $context);
    } finally {
        restore_error_handler();
    }
    if ($response === false) {
        throw new RuntimeException('Stripe checkout request failed.');
    }

    $decoded = json_decode($response, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Stripe returned an invalid response.');
    }
    $status = 0;
    foreach ($http_response_header ?? [] as $header) {
        if (preg_match('#^HTTP/\S+\s+([0-9]{3})#', $header, $matches)) {
            $status = (int) $matches[1];
            break;
        }
    }
    if ($status < 200 || $status >= 300) {
        $message = $decoded['error']['message'] ?? 'Stripe rejected the checkout request.';
        throw new RuntimeException(is_string($message) ? $message : 'Stripe rejected the checkout request.');
    }
    return $decoded;
}

function retrieveStripeCheckoutSession(string $sessionId): array
{
    $secretKey = (string) envValue('STRIPE_SECRET_KEY', '');
    if ($secretKey === '') {
        throw new RuntimeException('STRIPE_SECRET_KEY is not configured.');
    }

    $context = stream_context_create([
        'http' => [
            'method' => 'GET',
            'header' => [
                'Authorization: Basic ' . base64_encode($secretKey . ':'),
                'Accept: application/json',
            ],
            'timeout' => 20,
            'ignore_errors' => true,
        ],
    ]);

    set_error_handler(static function (int $severity, string $message): never {
        throw new ErrorException($message, 0, $severity);
    });
    try {
        $response = file_get_contents('https://api.stripe.com/v1/checkout/sessions/' . rawurlencode($sessionId), false, $context);
    } finally {
        restore_error_handler();
    }
    if ($response === false) {
        throw new RuntimeException('Stripe session verification failed.');
    }

    $decoded = json_decode($response, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Stripe returned an invalid session response.');
    }
    $status = 0;
    foreach ($http_response_header ?? [] as $header) {
        if (preg_match('#^HTTP/\S+\s+([0-9]{3})#', $header, $matches)) {
            $status = (int) $matches[1];
            break;
        }
    }
    if ($status < 200 || $status >= 300) {
        $message = $decoded['error']['message'] ?? 'Stripe rejected the session request.';
        throw new RuntimeException(is_string($message) ? $message : 'Stripe rejected the session request.');
    }
    return $decoded;
}

function verifyStripeSignature(string $body, string $header, string $secret): bool
{
    $timestamp = null;
    $signatures = [];
    foreach (explode(',', $header) as $part) {
        [$key, $value] = array_pad(explode('=', trim($part), 2), 2, '');
        if ($key === 't' && ctype_digit($value)) {
            $timestamp = (int) $value;
        } elseif ($key === 'v1' && preg_match('/^[a-f0-9]{64}$/i', $value)) {
            $signatures[] = $value;
        }
    }
    if ($timestamp === null || abs(time() - $timestamp) > 300 || $signatures === []) {
        return false;
    }

    $expected = hash_hmac('sha256', $timestamp . '.' . $body, $secret);
    foreach ($signatures as $signature) {
        if (hash_equals($expected, strtolower($signature))) {
            return true;
        }
    }
    return false;
}

loadEnvironment();
