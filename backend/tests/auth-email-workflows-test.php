<?php
declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

final class AuthWorkflowTestStatement extends PDOStatement
{
    public function __construct(
        private AuthWorkflowTestPdo $connection,
        private string $query
    ) {
    }

    public function execute(?array $params = null): bool
    {
        $this->connection->record($this->query, $params ?? []);
        return true;
    }

    public function fetchColumn(int $column = 0): mixed
    {
        return $this->connection->nextCount();
    }
}

final class AuthWorkflowTestPdo extends PDO
{
    public array $executions = [];
    public array $counts = [];

    public function __construct()
    {
    }

    public function prepare(string $query, array $options = []): PDOStatement|false
    {
        return new AuthWorkflowTestStatement($this, $query);
    }

    public function record(string $query, array $params): void
    {
        $this->executions[] = ['query' => $query, 'params' => $params];
    }

    public function nextCount(): int
    {
        return (int) array_shift($this->counts);
    }
}

function assertAuthWorkflow(bool $condition, string $message): void
{
    if (!$condition) {
        throw new RuntimeException($message);
    }
}

$pdo = new AuthWorkflowTestPdo();
$token = createAuthActionToken($pdo, 42, 'email_verification', 86400);
assertAuthWorkflow((bool) preg_match('/^[a-f0-9]{64}$/', $token), 'Tokens must contain 256 random bits.');
assertAuthWorkflow(
    $pdo->executions[1]['params']['token_hash'] === hash('sha256', $token),
    'Only the token hash must be stored.'
);
assertAuthWorkflow(
    $pdo->executions[1]['params']['user_id'] === 42
        && $pdo->executions[1]['params']['purpose'] === 'email_verification',
    'The token must be bound to the account and purpose.'
);
assertAuthWorkflow(
    str_contains($pdo->executions[0]['query'], 'UPDATE auth_action_tokens')
        && $pdo->executions[0]['params'] === ['user_id' => 42, 'purpose' => 'email_verification'],
    'Issuing a token must invalidate older tokens for the same action.'
);
$expiresAt = new DateTimeImmutable($pdo->executions[1]['params']['expires_at'], new DateTimeZone('UTC'));
$remainingLifetime = $expiresAt->getTimestamp() - time();
assertAuthWorkflow($remainingLifetime >= 86399 && $remainingLifetime <= 86400, 'Verification tokens must expire after 24 hours.');

$originalFrontendUrl = getenv('APP_FRONTEND_URL');
$originalEnvironment = getenv('APP_ENV');
putenv('APP_FRONTEND_URL=https://www.sanspapiersaintbernard.site');
putenv('APP_ENV=production');
assertAuthWorkflow(
    buildAuthActionLink('/reset-password', $token) === 'https://www.sanspapiersaintbernard.site/reset-password?token=' . $token,
    'Authentication links must use the configured frontend origin.'
);

putenv('APP_FRONTEND_URL=http://www.sanspapiersaintbernard.site');
putenv('APP_ENV=local');
$insecureUrlRejected = false;
try {
    buildAuthActionLink('/verify-email', $token);
} catch (RuntimeException) {
    $insecureUrlRejected = true;
}
assertAuthWorkflow($insecureUrlRejected, 'Production authentication links must use HTTPS.');

if ($originalFrontendUrl === false) {
    putenv('APP_FRONTEND_URL');
} else {
    putenv('APP_FRONTEND_URL=' . $originalFrontendUrl);
}
if ($originalEnvironment === false) {
    putenv('APP_ENV');
} else {
    putenv('APP_ENV=' . $originalEnvironment);
}

$pdo = new AuthWorkflowTestPdo();
$pdo->counts = [0, 0];
assertAuthWorkflow(
    allowPasswordResetRequest($pdo, 'member@example.org'),
    'A password reset request below both rate limits must be allowed.'
);
$attemptInserts = array_filter(
    $pdo->executions,
    static fn (array $execution): bool => str_contains($execution['query'], 'INSERT INTO auth_action_attempts')
);
assertAuthWorkflow(count($attemptInserts) === 2, 'Allowed requests must record both per-address and per-IP limits.');

$pdo = new AuthWorkflowTestPdo();
$pdo->counts = [5];
assertAuthWorkflow(
    !allowPasswordResetRequest($pdo, 'member@example.org'),
    'A password reset request over the per-address limit must be rejected.'
);
assertAuthWorkflow(
    count(array_filter(
        $pdo->executions,
        static fn (array $execution): bool => str_contains($execution['query'], 'INSERT INTO auth_action_attempts')
    )) === 0,
    'Rate-limited requests must not add more attempts.'
);

$pdo = new AuthWorkflowTestPdo();
$pdo->counts = [0, 30];
assertAuthWorkflow(
    !allowPasswordResetRequest($pdo, 'another-member@example.org'),
    'Password reset requests over the per-IP limit must be rejected.'
);
assertAuthWorkflow(
    count(array_filter(
        $pdo->executions,
        static fn (array $execution): bool => str_contains($execution['query'], 'INSERT INTO auth_action_attempts')
    )) === 0,
    'IP-rate-limited requests must not add more attempts.'
);

echo "Auth email workflow tests passed.\n";
