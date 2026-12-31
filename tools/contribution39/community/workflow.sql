CREATE TABLE IF NOT EXISTS contribution_events (
 seq BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 record_digest BINARY(32) NOT NULL,
 actor BINARY(32) NOT NULL,
 event_type ENUM('投稿','需补证','不采纳','可作参考','公开','下架','撤回','暂缓采用','模型采纳','撤销采纳') NOT NULL,
 occurred BIGINT NOT NULL,
 INDEX(record_digest,seq), INDEX(actor,event_type,occurred)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS model_decisions (
 seq BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 id CHAR(32) CHARACTER SET ascii NOT NULL,
 verdict ENUM('暂缓采用','模型采纳','撤销采纳') NOT NULL,
 revision VARCHAR(40) NOT NULL,
 explanation VARCHAR(350) NOT NULL,
 decided BIGINT NOT NULL,
 INDEX(id,seq),
 FOREIGN KEY(id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS submitter_info (
 id CHAR(32) CHARACTER SET ascii PRIMARY KEY,
 private_name VARCHAR(40) NOT NULL,
 contact VARCHAR(254) NOT NULL,
 nickname VARCHAR(16) NOT NULL,
 rank_visible BOOLEAN NOT NULL DEFAULT 0,
 FOREIGN KEY(id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS rank_links (
 author BINARY(32) PRIMARY KEY,
 mailbox_key BINARY(32) NOT NULL,
 INDEX(mailbox_key),
 FOREIGN KEY(author) REFERENCES visitors(sid) ON DELETE CASCADE
) ENGINE=InnoDB;
