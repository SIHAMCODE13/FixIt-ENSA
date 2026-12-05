-- FixIt ENSA : schéma MySQL 8 (utf8mb4)
-- Exécution :  mysql -u root -p < database/schema.sql
-- ATTENTION : supprime et recrée la base fixit_ensa.

DROP DATABASE IF EXISTS fixit_ensa;
CREATE DATABASE fixit_ensa CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fixit_ensa;

CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password      VARCHAR(100) NOT NULL,
  role          VARCHAR(20)  NOT NULL,
  profile_type  VARCHAR(20)  NOT NULL DEFAULT 'STUDENT',
  phone         VARCHAR(30)  NULL,
  active        BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT ck_users_role CHECK (role IN ('ADMIN','TECHNICIAN','STUDENT')),
  CONSTRAINT ck_users_profile CHECK (profile_type IN ('STUDENT','TEACHER','STAFF'))
) ENGINE=InnoDB;

CREATE TABLE categories (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL,
  description VARCHAR(255) NULL,
  CONSTRAINT uq_categories_name UNIQUE (name)
) ENGINE=InnoDB;

CREATE TABLE buildings (
  id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(80) NOT NULL,
  CONSTRAINT uq_buildings_name UNIQUE (name)
) ENGINE=InnoDB;

CREATE TABLE rooms (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(80) NOT NULL,
  building_id  BIGINT NOT NULL,
  CONSTRAINT uq_room UNIQUE (building_id, name),
  CONSTRAINT fk_room_building FOREIGN KEY (building_id) REFERENCES buildings(id)
) ENGINE=InnoDB;

CREATE TABLE tickets (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  title               VARCHAR(150) NOT NULL,
  description         TEXT         NOT NULL,
  status              VARCHAR(20)  NOT NULL DEFAULT 'NEW',
  priority            VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
  category_id         BIGINT NOT NULL,
  building_id         BIGINT NOT NULL,
  room_id             BIGINT NOT NULL,
  reporter_id         BIGINT NOT NULL,
  assigned_to_id      BIGINT NULL,
  photo_path          VARCHAR(255) NULL,
  resolution_note     TEXT NULL,
  validation_comment  VARCHAR(500) NULL,
  created_at          DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at          DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  assigned_at         DATETIME(6) NULL,
  resolved_at         DATETIME(6) NULL,
  closed_at           DATETIME(6) NULL,
  CONSTRAINT fk_t_category FOREIGN KEY (category_id)    REFERENCES categories(id),
  CONSTRAINT fk_t_building FOREIGN KEY (building_id)    REFERENCES buildings(id),
  CONSTRAINT fk_t_room     FOREIGN KEY (room_id)        REFERENCES rooms(id),
  CONSTRAINT fk_t_reporter FOREIGN KEY (reporter_id)    REFERENCES users(id),
  CONSTRAINT fk_t_tech     FOREIGN KEY (assigned_to_id) REFERENCES users(id),
  CONSTRAINT ck_t_status   CHECK (status IN ('NEW','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED')),
  CONSTRAINT ck_t_priority CHECK (priority IN ('LOW','MEDIUM','HIGH','URGENT')),
  INDEX idx_t_status (status),
  INDEX idx_t_reporter (reporter_id),
  INDEX idx_t_tech (assigned_to_id),
  INDEX idx_t_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE ticket_history (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  ticket_id     BIGINT NOT NULL,
  actor_id      BIGINT NOT NULL,
  from_status   VARCHAR(20) NULL,
  to_status     VARCHAR(20) NOT NULL,
  comment       VARCHAR(500) NULL,
  created_at    DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_h_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  CONSTRAINT fk_h_actor  FOREIGN KEY (actor_id)  REFERENCES users(id),
  CONSTRAINT ck_h_from CHECK (from_status IS NULL OR from_status IN ('NEW','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED')),
  CONSTRAINT ck_h_to   CHECK (to_status IN ('NEW','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED')),
  INDEX idx_h_ticket (ticket_id)
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT NOT NULL,
  ticket_id   BIGINT NULL,
  message     VARCHAR(300) NOT NULL,
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_n_user   FOREIGN KEY (user_id)   REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_n_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  INDEX idx_n_user_read (user_id, is_read)
) ENGINE=InnoDB;
