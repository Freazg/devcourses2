-- ============================================================
--  DevCourses — схема бази даних
--  ЛР №2: MySQL + Node.js + Sequelize
-- ============================================================

CREATE DATABASE IF NOT EXISTS devcourses_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE devcourses_db;

-- ------------------------------------------------------------
--  Таблиця категорій (1 сторона зв'язку One-to-Many)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Categories (
  id        INT          NOT NULL AUTO_INCREMENT,
  name      VARCHAR(80)  NOT NULL,
  slug      VARCHAR(80)  NOT NULL UNIQUE,
  createdAt DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- ------------------------------------------------------------
--  Таблиця курсів (Many сторона зв'язку One-to-Many)
--  Один курс належить до однієї категорії
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Courses (
  id          INT           NOT NULL AUTO_INCREMENT,
  title       VARCHAR(150)  NOT NULL,
  description TEXT          NOT NULL,
  duration_h  INT           NOT NULL DEFAULT 0,
  level       ENUM('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner',
  CategoryId  INT           NOT NULL,
  createdAt   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (CategoryId) REFERENCES Categories(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
--  Початкові дані
-- ------------------------------------------------------------
INSERT INTO Categories (name, slug) VALUES
  ('Frontend', 'frontend'),
  ('Backend',  'backend'),
  ('DevOps',   'devops');

INSERT INTO Courses (title, description, duration_h, level, CategoryId) VALUES
  ('HTML & CSS Основи',     'Семантична верстка, Flexbox, Grid, адаптивний дизайн',  40, 'beginner',     1),
  ('JavaScript з нуля',     'Основи JS, DOM, асинхронність, ES6+',                   60, 'beginner',     1),
  ('React.js',              'Компонентна архітектура, хуки, стейт-менеджмент',       55, 'intermediate', 1),
  ('Node.js & Express',     'Серверна розробка, REST API, Express.js',               50, 'intermediate', 2),
  ('MySQL та Sequelize',    'Реляційні БД, SQL запити, ORM Sequelize',               35, 'intermediate', 2),
  ('Git & GitHub',          'Контроль версій, гілки, pull requests',                 15, 'beginner',     3);

-- ------------------------------------------------------------
--  Демонстраційні SQL-запити
-- ------------------------------------------------------------

-- SELECT: всі курси
-- SELECT * FROM Courses;

-- SELECT з JOIN: курси з назвою категорії
-- SELECT c.title, c.level, cat.name AS category
-- FROM Courses c
-- JOIN Categories cat ON c.CategoryId = cat.id;

-- INSERT: новий курс
-- INSERT INTO Courses (title, description, duration_h, level, CategoryId)
-- VALUES ('Python', 'Основи Python для розробників', 45, 'beginner', 2);

-- UPDATE: змінити тривалість курсу
-- UPDATE Courses SET duration_h = 70 WHERE title = 'JavaScript з нуля';

-- DELETE: видалити курс
-- DELETE FROM Courses WHERE id = 6;
