const express  = require('express');
const sequelize = require('./config/database');
const Category  = require('./models/Category');
const Course    = require('./models/Course');

const app  = express();
const PORT = 3001;

app.use(express.json());

// ── Зв'язок One-to-Many: Category has many Courses ──────────────
Category.hasMany(Course);
Course.belongsTo(Category);

// ── Синхронізація БД при старті ──────────────────────────────────
sequelize.authenticate()
  .then(() => console.log('MySQL підключено успішно'))
  .catch(err => { console.error('Помилка підключення:', err); process.exit(1); });

sequelize.sync()
  .then(() => console.log('Таблиці синхронізовано'))
  .catch(err => console.error('Помилка синхронізації:', err));

// ================================================================
//  МАРШРУТИ — КАТЕГОРІЇ
// ================================================================

// GET /categories — всі категорії
app.get('/categories', async (req, res) => {
  const categories = await Category.findAll();
  res.json(categories);
});

// POST /categories — створити категорію
app.post('/categories', async (req, res) => {
  const { name, slug } = req.body;
  if (!name || !slug)
    return res.status(400).json({ error: 'Поля name та slug обовязкові' });
  const category = await Category.create({ name, slug });
  res.status(201).json(category);
});

// ================================================================
//  МАРШРУТИ — КУРСИ
// ================================================================

// GET /courses — всі курси разом з категорією (JOIN)
app.get('/courses', async (req, res) => {
  const courses = await Course.findAll({ include: Category });
  res.json(courses);
});

// GET /courses/:id — один курс
app.get('/courses/:id', async (req, res) => {
  const course = await Course.findByPk(req.params.id, { include: Category });
  if (!course) return res.status(404).json({ error: 'Курс не знайдено' });
  res.json(course);
});

// POST /courses — додати курс
app.post('/courses', async (req, res) => {
  const { title, description, duration_h, level, CategoryId } = req.body;
  if (!title || !description || !CategoryId)
    return res.status(400).json({ error: 'Поля title, description, CategoryId обовязкові' });
  const course = await Course.create({ title, description, duration_h, level, CategoryId });
  res.status(201).json(course);
});

// PUT /courses/:id — оновити курс
app.put('/courses/:id', async (req, res) => {
  const course = await Course.findByPk(req.params.id);
  if (!course) return res.status(404).json({ error: 'Курс не знайдено' });
  await course.update(req.body);
  res.json(course);
});

// DELETE /courses/:id — видалити курс
app.delete('/courses/:id', async (req, res) => {
  const course = await Course.findByPk(req.params.id);
  if (!course) return res.status(404).json({ error: 'Курс не знайдено' });
  await course.destroy();
  res.json({ message: 'Курс видалено', course });
});

// ================================================================
//  ДЕМОНСТРАЦІЯ SQL ОПЕРАЦІЙ (запускається один раз при старті)
// ================================================================
async function demoOperations() {
  console.log('\n=== ДЕМОНСТРАЦІЯ SQL ОПЕРАЦІЙ ===');

  // SELECT all
  const all = await Course.findAll();
  console.log(`SELECT: знайдено ${all.length} курсів`);

  // INSERT
  const newCourse = await Course.create({
    title: 'Python для початківців',
    description: 'Основи Python, автоматизація, веб-розробка',
    duration_h: 45,
    level: 'beginner',
    CategoryId: 2,
  });
  console.log(`INSERT: додано курс "${newCourse.title}" (id=${newCourse.id})`);

  // UPDATE
  await Course.update({ duration_h: 50 }, { where: { id: newCourse.id } });
  console.log(`UPDATE: тривалість курсу id=${newCourse.id} змінено на 50 год`);

  // SELECT one
  const found = await Course.findByPk(newCourse.id, { include: Category });
  console.log(`SELECT BY PK: "${found.title}", категорія="${found.Category?.name}"`);

  // DELETE
  await Course.destroy({ where: { id: newCourse.id } });
  console.log(`DELETE: курс id=${newCourse.id} видалено`);

  console.log('=== ДЕМОНСТРАЦІЮ ЗАВЕРШЕНО ===\n');
}

// ── Запуск сервера ────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
  // Невелика затримка щоб синхронізація встигла завершитись
  setTimeout(demoOperations, 1000);
});
