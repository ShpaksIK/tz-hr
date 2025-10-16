const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Ошибка подключения к БД:', err.message);
    } else {
        console.log('Подключение к базе данных установлено');
        initializeDatabase();
    }
});

function initializeDatabase() {
    const fs = require('fs');
    const creatreSQL = fs.readFileSync(path.join(__dirname, '/sql/create.sql'), 'utf8');
    
    db.exec(creatreSQL, (err) => {
        if (err) {
            console.error('Ошибка инициализации БД:', err);
        } else {
            console.log('База данных инициализирована');
        }
    });

    // db.exec(fs.readFileSync(path.join(__dirname, '/sql/insertTest.sql'), 'utf8'), (err) => {
    //     if (err) {
    //         console.error('Ошибка заполнения БД:', err);
    //     } else {
    //         console.log('База данных заполнена');
    //     }
    // });
}

module.exports = db;