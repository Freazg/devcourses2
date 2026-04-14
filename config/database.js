const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  'devcourses_db', // назва бази даних
  'root',          // користувач MySQL
  'password',      // пароль (замінити на свій)
  {
    host: 'localhost',
    dialect: 'mysql',
    logging: false,  // вимкнути SQL-логи в консолі (поставити console.log для дебагу)
  }
);

module.exports = sequelize;
