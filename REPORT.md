# Лабораторна робота №2

**Тема:** Створення бази даних MySQL. Підключення Node.js до MySQL. Робота з ORM Sequelize. Реалізація зв'язку One-to-Many.

**Дисципліна:** WEB-орієнтовані технології. Backend розробки

**Виконав:** студент групи ІО-31 Сас Євгеній Олександрович
**Перевірила:** Світлана Леонідівна Проскура

КПІ ім. Ігоря Сікорського, ФІОТ, кафедра ІСТ — Київ, 2026

---

## Зміст

1. [Мета роботи](#1-мета-роботи)
2. [Опис предметної області та бізнес-логіка](#2-опис-предметної-області-та-бізнес-логіка)
3. [Функціональні вимоги](#3-функціональні-вимоги)
4. [Нефункціональні вимоги](#4-нефункціональні-вимоги)
5. [Use Case діаграма](#5-use-case-діаграма)
6. [ER-діаграма](#6-er-діаграма)
7. [Архітектура](#7-архітектура)
8. [SQL-схема бази даних](#8-sql-схема-бази-даних)
9. [Sequelize ORM: моделі та асоціації](#9-sequelize-orm-моделі-та-асоціації)
10. [REST API маршрути](#10-rest-api-маршрути)
11. [Тестування](#11-тестування)
12. [Версійний контроль Git](#12-версійний-контроль-git)
13. [Висновки](#13-висновки)
14. [Список використаних джерел](#14-список-використаних-джерел)

---

## 1. Мета роботи

Набути практичних навичок проєктування і використання реляційних баз даних MySQL у поєднанні з Node.js та ORM Sequelize:

- Спроєктувати схему БД на основі бізнес-моделі;
- Реалізувати зв'язок **One-to-Many** між таблицями;
- Опанувати декларативний підхід Sequelize до опису моделей і асоціацій;
- Виконати CRUD-операції через ORM замість прямого SQL;
- Дослідити еквівалентність ORM-методів і SQL-запитів.

---

## 2. Опис предметної області та бізнес-логіка

### 2.1 Контекст

Платформа **DevCourses** містить каталог IT-курсів, що згруповані за категоріями (напрямами розробки). Бізнес-цінність — швидкий пошук релевантних курсів за категорією, рівнем складності або тривалістю.

### 2.2 Сутності бізнес-моделі

| Сутність | Опис | Приклад |
|----------|------|---------|
| **Категорія** (Category) | Напрям курсів | Frontend, Backend, DevOps |
| **Курс** (Course) | Окрема навчальна одиниця | "Express.js для початківців" |

### 2.3 Бізнес-правила

- **БР-1.** Кожен курс **обов'язково** належить рівно одній категорії (1:M).
- **БР-2.** Категорія **може існувати без курсів** (наприклад, нова порожня).
- **БР-3.** Видалення категорії **не каскадне**: курси отримують `category_id = NULL` (`ON DELETE SET NULL`).
- **БР-4.** Курс має один із трьох рівнів: `beginner`, `intermediate`, `advanced`.
- **БР-5.** `slug` категорії — унікальний URL-дружній ідентифікатор (для маршруту `/courses/frontend`).
- **БР-6.** Тривалість курсу зберігається у годинах (`duration_h`) — для розрахунку навантаження.

### 2.4 Бізнес-процеси

**БП-1. Перегляд курсів обраної категорії**

```
1. Користувач обирає категорію (наприклад, Frontend)
2. Система виконує JOIN-запит:
   SELECT * FROM courses WHERE category_id = :id
3. Повертається список курсів із розширеною інформацією
   (Sequelize: Course.findAll({ where, include: Category }))
```

**БП-2. Каталог із групуванням**

```
1. Запит: GET /categories?include=courses
2. Sequelize: Category.findAll({ include: { model: Course } })
3. Результат — масив категорій, у кожній — масив курсів
```

---

## 3. Функціональні вимоги

| ID | Назва | Опис | Пріоритет |
|----|-------|------|-----------|
| **FR-001** | Створення БД | Schema-script `devcourses_db` з utf8mb4 | High |
| **FR-002** | Таблиця categories | id (PK), name, slug (UK) | High |
| **FR-003** | Таблиця courses | id (PK), title, description, duration_h, level (ENUM), category_id (FK) | High |
| **FR-004** | Зв'язок 1:M | Category.hasMany(Course), Course.belongsTo(Category) | High |
| **FR-005** | GET /categories | Список усіх категорій | High |
| **FR-006** | POST /categories | Створення нової категорії | High |
| **FR-007** | GET /courses | Список курсів із JOIN категорії | High |
| **FR-008** | GET /courses/:id | Один курс із прив'язаною категорією | High |
| **FR-009** | POST /courses | Створення курсу з вказанням `category_id` | High |
| **FR-010** | PUT /courses/:id | Оновлення курсу | Medium |
| **FR-011** | DELETE /courses/:id | Видалення курсу | Medium |
| **FR-012** | Demo-операції при старті | Автозаповнення тестовими даними | Low |
| **FR-013** | Валідація FK | Помилка 400 при `category_id`, що не існує | High |

---

## 4. Нефункціональні вимоги

| ID | Категорія | Вимога |
|----|-----------|--------|
| **NFR-001** | Продуктивність | Запит до 1000 курсів — < 100 мс |
| **NFR-002** | Сумісність | MySQL 5.7+ або MariaDB 10.3+ |
| **NFR-003** | Цілісність | Foreign Key constraints на рівні БД |
| **NFR-004** | Локалізація | Підтримка кирилиці (utf8mb4_unicode_ci) |
| **NFR-005** | Безпека | Параметризовані запити (Sequelize за замовчуванням) — захист від SQL-ін'єкцій |
| **NFR-006** | Підтримуваність | ORM-моделі окремо від маршрутів |
| **NFR-007** | Документованість | Conventional Commits + README з API |

---

## 5. Use Case діаграма

```mermaid
flowchart LR
    User((Користувач API))
    Admin((Адмін))

    subgraph DB[База даних DevCourses]
        UC1([Переглянути категорії])
        UC2([Переглянути курси])
        UC3([Знайти курс за ID])
        UC4([Фільтрувати за категорією])

        UC5([Створити категорію])
        UC6([Створити курс])
        UC7([Оновити курс])
        UC8([Видалити курс])
        UC9([Управляти зв'язками])
    end

    User --- UC1
    User --- UC2
    User --- UC3
    User --- UC4

    Admin --- UC5
    Admin --- UC6
    Admin --- UC7
    Admin --- UC8
    Admin --- UC9
    Admin --- UC1
    Admin --- UC2

    UC6 -.requires.-> UC1
    UC4 -.includes.-> UC1
```

---

## 6. ER-діаграма

```mermaid
erDiagram
    CATEGORY ||--o{ COURSE : "містить (1:M)"

    CATEGORY {
        int id PK
        varchar(80) name
        varchar(80) slug UK
    }

    COURSE {
        int id PK
        varchar(150) title
        text description
        int duration_h
        enum level "beginner|intermediate|advanced"
        int category_id FK "ON DELETE SET NULL"
    }
```

**Аналіз кардинальності:**

- `CATEGORY ||--o{ COURSE` означає:
  - **Зліва `||`** — рівно одна категорія;
  - **Справа `o{`** — нуль або більше курсів;
  - Тобто: курс **завжди** належить одній категорії, але категорія може мати **0..N** курсів.

---

## 7. Архітектура

```mermaid
flowchart TB
    Client[HTTP Client<br/>curl / Postman]

    subgraph App[Node.js застосунок :3001]
        Express[Express server]
        Routes[CRUD routes<br/>/categories, /courses]

        subgraph ORM[Sequelize ORM]
            ModelC[Category model]
            ModelCo[Course model]
            Assoc[Associations<br/>hasMany / belongsTo]
        end
    end

    DB[(MySQL<br/>devcourses_db)]

    Client -->|HTTP| Express
    Express --> Routes
    Routes --> ORM
    ORM -->|SQL| DB
    DB -->|results| ORM
```

### Структура проєкту

```
lab2/
├── config/
│   └── database.js       # Sequelize підключення
├── models/
│   ├── Category.js       # Sequelize модель (1 сторона)
│   └── Course.js         # Sequelize модель (M сторона)
├── sql/
│   └── schema.sql        # SQL-скрипт CREATE TABLE
├── server.js             # Express + асоціації + CRUD
├── package.json
└── README.md
```

---

## 8. SQL-схема бази даних

### 8.1 `sql/schema.sql`

```sql
CREATE DATABASE IF NOT EXISTS devcourses_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE devcourses_db;

CREATE TABLE categories (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(80) NOT NULL,
  slug      VARCHAR(80) NOT NULL UNIQUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE courses (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  description TEXT,
  duration_h  INT DEFAULT 0,
  level       ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
  category_id INT,
  createdAt   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Seed data
INSERT INTO categories (name, slug) VALUES
  ('Frontend', 'frontend'),
  ('Backend',  'backend'),
  ('DevOps',   'devops');

INSERT INTO courses (title, description, duration_h, level, category_id) VALUES
  ('HTML/CSS Basics',     'Початковий курс HTML5 і CSS3', 20, 'beginner',     1),
  ('JavaScript Pro',      'Поглиблений JS, ES2024',       40, 'intermediate', 1),
  ('Node.js & Express',   'Серверний JavaScript',          30, 'intermediate', 2),
  ('MySQL для розробників', 'SQL та оптимізація',          25, 'beginner',     2),
  ('Docker Basics',        'Контейнеризація',              15, 'beginner',     3),
  ('Kubernetes',           'Оркестрація контейнерів',      35, 'advanced',     3);
```

---

## 9. Sequelize ORM: моделі та асоціації

### 9.1 Підключення (`config/database.js`)

```js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('devcourses_db', 'root', 'password', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,                      // не виводити SQL у консоль
  define: {
    timestamps: true,                  // createdAt + updatedAt
    underscored: false,
  },
});

module.exports = sequelize;
```

### 9.2 Модель Category (`models/Category.js`)

```js
const { DataTypes } = require('sequelize');
const sequelize    = require('../config/database');

const Category = sequelize.define('Category', {
  name: { type: DataTypes.STRING(80), allowNull: false },
  slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
}, {
  tableName: 'categories',
});

module.exports = Category;
```

### 9.3 Модель Course (`models/Course.js`)

```js
const { DataTypes } = require('sequelize');
const sequelize    = require('../config/database');

const Course = sequelize.define('Course', {
  title:       { type: DataTypes.STRING(150), allowNull: false },
  description: { type: DataTypes.TEXT },
  duration_h:  { type: DataTypes.INTEGER, defaultValue: 0 },
  level: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
    defaultValue: 'beginner',
  },
}, {
  tableName: 'courses',
});

module.exports = Course;
```

### 9.4 Асоціації (`server.js`)

```js
const Category = require('./models/Category');
const Course   = require('./models/Course');

// One-to-Many: Category 1 — N Course
Category.hasMany(Course,    { foreignKey: 'category_id', as: 'courses' });
Course.belongsTo(Category,  { foreignKey: 'category_id', as: 'category' });
```

**Що робить Sequelize під капотом:**

- `hasMany` — додає у `Course` поле `category_id` (FK).
- `belongsTo` — створює методи `course.getCategory()`, `course.setCategory()`.
- `as: 'courses'` — псевдонім для include.

### 9.5 Еквівалентність ORM ↔ SQL

| Sequelize | Згенерований SQL |
|-----------|-------------------|
| `Category.findAll()` | `SELECT * FROM categories` |
| `Course.findAll({ include: { model: Category, as: 'category' } })` | `SELECT courses.*, categories.* FROM courses LEFT JOIN categories ON courses.category_id = categories.id` |
| `Category.findByPk(1, { include: 'courses' })` | `SELECT * FROM categories WHERE id = 1; SELECT * FROM courses WHERE category_id = 1` |
| `Course.create({ title: 'X', category_id: 2 })` | `INSERT INTO courses (title, category_id) VALUES ('X', 2)` |
| `Course.update({ level: 'advanced' }, { where: { id: 5 } })` | `UPDATE courses SET level = 'advanced' WHERE id = 5` |

---

## 10. REST API маршрути

### 10.1 Маршрути (`server.js`)

```js
const express = require('express');
const sequelize = require('./config/database');
const Category  = require('./models/Category');
const Course    = require('./models/Course');

const app = express();
app.use(express.json());

// ── CATEGORIES ───────────────────────────────────────────────────────
app.get('/categories', async (req, res) => {
  const categories = await Category.findAll({
    include: { model: Course, as: 'courses' },
  });
  res.json({ count: categories.length, data: categories });
});

app.post('/categories', async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── COURSES ──────────────────────────────────────────────────────────
app.get('/courses', async (req, res) => {
  const courses = await Course.findAll({
    include: { model: Category, as: 'category' },
  });
  res.json({ count: courses.length, data: courses });
});

app.get('/courses/:id', async (req, res) => {
  const course = await Course.findByPk(req.params.id, {
    include: { model: Category, as: 'category' },
  });
  if (!course) return res.status(404).json({ error: 'Курс не знайдено' });
  res.json(course);
});

app.post('/courses', async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/courses/:id', async (req, res) => {
  const course = await Course.findByPk(req.params.id);
  if (!course) return res.status(404).json({ error: 'Курс не знайдено' });
  await course.update(req.body);
  res.json(course);
});

app.delete('/courses/:id', async (req, res) => {
  const deleted = await Course.destroy({ where: { id: req.params.id } });
  if (!deleted) return res.status(404).json({ error: 'Курс не знайдено' });
  res.json({ message: 'Курс видалено' });
});

// ── Запуск ───────────────────────────────────────────────────────────
sequelize.sync().then(() => {
  app.listen(3001, () => console.log('Server on http://localhost:3001'));
});
```

### 10.2 Підсумок ендпоінтів

| Метод | URL | Опис | HTTP-код |
|-------|-----|------|----------|
| GET | `/categories` | Усі категорії з курсами | 200 |
| POST | `/categories` | Створити категорію | 201 / 400 |
| GET | `/courses` | Усі курси з категоріями (JOIN) | 200 |
| GET | `/courses/:id` | Один курс | 200 / 404 |
| POST | `/courses` | Створити курс | 201 / 400 |
| PUT | `/courses/:id` | Оновити курс | 200 / 404 |
| DELETE | `/courses/:id` | Видалити курс | 200 / 404 |

---

## 11. Тестування

### 11.1 Перевірка зв'язку 1:M

```bash
# Усі курси з вкладеним об'єктом категорії
curl http://localhost:3001/courses
```

Очікуваний фрагмент відповіді:
```json
{
  "id": 3,
  "title": "Node.js & Express",
  "duration_h": 30,
  "level": "intermediate",
  "category_id": 2,
  "category": {
    "id": 2,
    "name": "Backend",
    "slug": "backend"
  }
}
```

### 11.2 Створення курсу з прив'язкою

```bash
curl -X POST http://localhost:3001/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"TypeScript","duration_h":25,"level":"intermediate","category_id":1}'
```

### 11.3 Перевірка цілісності FK

```bash
# 1. Створення курсу з неіснуючою категорією
curl -X POST http://localhost:3001/courses \
  -d '{"title":"X","category_id":999}'
# → 400 Bad Request: foreign key constraint violated

# 2. Видалення категорії — курси отримують NULL
DELETE FROM categories WHERE id = 1;
SELECT category_id FROM courses WHERE id IN (1, 2);
# → NULL, NULL  (через ON DELETE SET NULL)
```

### 11.4 Демо-операції при старті

При запуску `server.js` автоматично виконується `demoOperations()`, що:
1. Перевіряє наявність даних (`Category.count()`).
2. Якщо категорій нема — створює 3 категорії та 6 курсів.
3. Виводить у консоль JOIN-запит:
```
[Frontend]
  ▸ HTML/CSS Basics (20h, beginner)
  ▸ JavaScript Pro (40h, intermediate)
[Backend]
  ▸ Node.js & Express (30h, intermediate)
  ▸ MySQL для розробників (25h, beginner)
[DevOps]
  ▸ Docker Basics (15h, beginner)
  ▸ Kubernetes (35h, advanced)
```

---

## 12. Версійний контроль Git

```mermaid
gitGraph
   commit id: "init"
   branch develop
   checkout develop
   branch feature/database-schema
   commit id: "SQL schema"
   checkout develop
   merge feature/database-schema
   branch feature/sequelize-models
   commit id: "Models + assoc"
   checkout develop
   merge feature/sequelize-models
   branch feature/crud-api
   commit id: "CRUD routes"
   checkout develop
   merge feature/crud-api
   checkout main
   merge develop tag: "v1.0.0"
```

| Гілка | Призначення |
|-------|-------------|
| `feature/database-schema` | SQL-скрипт + seed-дані |
| `feature/sequelize-models` | Моделі Category / Course + асоціації |
| `feature/crud-api` | Express CRUD маршрути |

**Репозиторій:** https://github.com/Freazg/devcourses2

---

## 13. Висновки

У результаті виконання лабораторної роботи №2:

1. **Спроєктовано БД:** дві таблиці (`categories`, `courses`) з зв'язком One-to-Many через FK `category_id`.
2. **Реалізовано ORM-шар:** Sequelize-моделі з декларативним описом полів, типів і обмежень.
3. **Налаштовано асоціації:** `Category.hasMany(Course)` та `Course.belongsTo(Category)` — це автоматично додає FK і генерує методи `getCategory()`, `setCategory()`, `getCourses()`.
4. **Реалізовано CRUD:** 7 маршрутів з підтримкою `include` для JOIN-запитів. Всі помилки обробляються (400/404).
5. **Підкреслено переваги ORM:**
   - Захист від SQL-ін'єкцій через параметризовані запити;
   - Робота з даними як з JS-об'єктами (без ручного парсингу рядків);
   - Можливість міграції на іншу СУБД (PostgreSQL, SQLite) зміною `dialect`.
6. **Демо-операції** при старті дозволяють миттєво перевірити схему й заповнити БД тестовими даними.

Опанована модель ORM-абстракції та паттерн асоціацій — фундамент для повноцінних застосунків (ЛР3 побудована на цій же базі з додаванням моделі User).

---

## 14. Список використаних джерел

1. Sequelize Documentation. **Getting Started.** — https://sequelize.org/docs/v6/getting-started
2. Sequelize Documentation. **Associations.** — https://sequelize.org/docs/v6/core-concepts/assocs
3. MySQL Reference Manual. **Foreign Key Constraints.** — https://dev.mysql.com/doc/refman/8.0/en/create-table-foreign-keys.html
4. npm: mysql2. — https://www.npmjs.com/package/mysql2
5. Express.js Documentation. — https://expressjs.com
6. Mermaid.js. **Entity Relationship Diagrams.** — https://mermaid.js.org/syntax/entityRelationshipDiagram.html
7. ДСТУ 3008:2015. Документація. Звіти у сфері науки і техніки.
