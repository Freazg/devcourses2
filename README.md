# DevCourses — ЛР №2: MySQL + Sequelize

**Автор:** Сас Євгеній Олександрович, група ІО-31
Дисципліна: WEB-орієнтовані технології. Backend розробки
КПІ ім. Ігоря Сікорського, ФІОТ, кафедра ІСТ

## Тема
Створення бази даних у MySQL. Підключення Node.js до MySQL. Робота з ORM Sequelize.

## Структура проєкту

```
lab2/
├── config/
│   └── database.js      # Підключення до MySQL через Sequelize
├── models/
│   ├── Category.js      # Модель категорії (1 сторона One-to-Many)
│   └── Course.js        # Модель курсу (Many сторона One-to-Many)
├── sql/
│   └── schema.sql       # SQL-схема БД та демо-запити
├── server.js            # Express сервер + CRUD маршрути
├── package.json
└── README.md
```

## Зв'язок One-to-Many

```
Category (1) ──────── (Many) Course
```

Одна категорія може мати багато курсів. Sequelize реалізує це через:
- `Category.hasMany(Course)` — у категорії є багато курсів
- `Course.belongsTo(Category)` — курс належить до категорії

## Запуск

```bash
# 1. Встановити залежності
npm install

# 2. Створити базу даних у MySQL
mysql -u root -p < sql/schema.sql

# 3. Вказати пароль MySQL у config/database.js

# 4. Запустити сервер
npm start
# → http://localhost:3001
```

## API маршрути

| Метод  | URL              | Опис                        |
|--------|------------------|-----------------------------|
| GET    | /categories      | Всі категорії               |
| POST   | /categories      | Створити категорію          |
| GET    | /courses         | Всі курси (з категорією)    |
| GET    | /courses/:id     | Один курс                   |
| POST   | /courses         | Додати курс                 |
| PUT    | /courses/:id     | Оновити курс                |
| DELETE | /courses/:id     | Видалити курс               |
