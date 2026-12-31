CREATE TABLE tasks (
 code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 scene VARCHAR(80) NOT NULL, title VARCHAR(200) NOT NULL, paused BOOLEAN NOT NULL,
 INDEX(scene,code)
) ENGINE=InnoDB;
CREATE TABLE visitors (
 sid BINARY(32) PRIMARY KEY, created BIGINT NOT NULL
) ENGINE=InnoDB;
CREATE TABLE submissions (
 id CHAR(32) CHARACTER SET ascii PRIMARY KEY, author BINARY(32) NOT NULL,
 task VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 parent CHAR(32) CHARACTER SET ascii, body VARCHAR(700) NOT NULL,
 source VARCHAR(350) NOT NULL, excerpt VARCHAR(200) NOT NULL,
 share_image BOOLEAN NOT NULL, created BIGINT NOT NULL,
 FOREIGN KEY (author) REFERENCES visitors(sid),
 FOREIGN KEY (task) REFERENCES tasks(code),
 FOREIGN KEY (parent) REFERENCES submissions(id) ON DELETE SET NULL,
 INDEX(author,created), INDEX(task,created), INDEX(created)
) ENGINE=InnoDB;
CREATE TABLE attachments (
 id CHAR(32) CHARACTER SET ascii PRIMARY KEY,
 ext ENUM('jpg','png','pdf') NOT NULL, size INT UNSIGNED NOT NULL,
 digest BINARY(32) NOT NULL, original MEDIUMBLOB NOT NULL, preview MEDIUMBLOB,
 FOREIGN KEY (id) REFERENCES submissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE reviews (
 id CHAR(32) CHARACTER SET ascii PRIMARY KEY, reviewer BINARY(32) NOT NULL,
 verdict ENUM('需补证','不采纳','可作参考') NOT NULL,
 feedback VARCHAR(400) NOT NULL, scope VARCHAR(120) NOT NULL,
 listed BOOLEAN NOT NULL, reviewed BIGINT NOT NULL,
 FOREIGN KEY (id) REFERENCES submissions(id) ON DELETE CASCADE,
 FOREIGN KEY (reviewer) REFERENCES visitors(sid), INDEX(listed,reviewed)
) ENGINE=InnoDB;
CREATE SQL SECURITY INVOKER VIEW catalog AS
 SELECT s.id,t.code,t.scene,t.title,s.excerpt,r.reviewed,
 (s.share_image=1 AND a.ext IN ('jpg','png')) AS pictured
 FROM submissions s JOIN tasks t ON t.code=s.task JOIN reviews r ON r.id=s.id
 LEFT JOIN attachments a ON a.id=s.id
 WHERE s.excerpt<>'' AND r.listed=1 AND r.verdict='可作参考' AND r.reviewer<>s.author AND t.paused=0;
