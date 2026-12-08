CREATE TABLE IF NOT EXISTS member_message_replies (
    id CHAR(36) NOT NULL,
    message_id CHAR(36) NOT NULL,
    admin_email VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    resend_email_id VARCHAR(255) NOT NULL,
    sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY member_message_replies_resend_email_id (resend_email_id),
    KEY member_message_replies_message_sent (message_id, sent_at),
    CONSTRAINT fk_member_message_replies_message
        FOREIGN KEY (message_id) REFERENCES member_messages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
