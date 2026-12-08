ALTER TABLE users
    ADD COLUMN last_seen_at DATETIME NULL DEFAULT NULL AFTER auth_version;

CREATE TABLE IF NOT EXISTS visitor_sessions (
    visit_date DATE NOT NULL,
    session_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    PRIMARY KEY (visit_date, session_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
