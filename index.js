const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

app.get('/api/filters', (req, res) => {
    const queryDepartments = 'SELECT name FROM Department ORDER BY name';
    const queryPositions = 'SELECT name FROM Position ORDER BY name';

    db.all(queryDepartments, [], (err, departments) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }

        db.all(queryPositions, [], (err, positions) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }

            res.json({
                departments: departments.map(d => d.name),
                positions: positions.map(p => p.name)
            });
        });
    });
})

// Получить всех сотрудников
app.get('/api/employees', (req, res) => {
    const query = `
        SELECT Employee.id, first_name, last_name, patronymic, birth_date, passport_number,
        passport_series, phone, email, address, salary, hire_date, is_active,
        Position.name AS position, Department.name AS department,
            CASE WHEN is_active = 1 THEN 'Работает' ELSE 'Уволен' END AS status
        FROM Employee
        JOIN Position ON Employee.id_position = Position.id
        JOIN Department ON Position.id_department = Department.id`;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Получить сотрудника по id
app.get('/api/employees/:id', (req, res) => {
    const { id } = req.params;

    const query = `
        SELECT Employee.id, first_name, last_name, patronymic, birth_date, passport_number,
        passport_series, phone, email, address, salary, hire_date, is_active,
        Position.name AS position, Department.name AS department,
            CASE WHEN is_active = 1 THEN 'Работает' ELSE 'Уволен' END AS status
        FROM Employee 
        JOIN Position ON Employee.id_position = Position.id
        JOIN Department ON Position.id_department = Department.id 
        WHERE Employee.id = ?`;
    
    db.get(query, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Сотрудник не найден' });
            return;
        }
        res.json(row);
    });
});

// Создать нового сотрудника
app.post('/api/employees', (req, res) => {
    const {
        last_name, first_name, patronymic, birth_date, passport_number, 
        passport_series, phone, email, address, salary, hire_date, position
    } = req.body;
 
    const query = `
        INSERT INTO Employee 
        (last_name, first_name, patronymic, birth_date, passport_number, passport_series, 
        phone, email, address, salary, hire_date, id_position)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        (SELECT id FROM Position WHERE name = ?));`;
    const params = [
        last_name, first_name, patronymic, birth_date, passport_number, 
        passport_series, phone, email, address, salary, hire_date, position
    ];

    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id: this.lastID, message: 'Сотрудник успешно создан' });
    });
});


// Обновить сотрудника
app.put('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    
    // Проверяем, не уволен ли сотрудник
    const query = `SELECT is_active FROM Employee WHERE id = ?`
    db.get(query, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (row && !row.is_active) {
            res.status(400).json({ error: 'Нельзя редактировать уволенного сотрудника' });
            return;
        }

        const {
            last_name, first_name, patronymic, birth_date, passport_number, 
            passport_series, phone, email, address, salary, hire_date, position
        } = req.body;

        const query = `
            UPDATE Employee SET 
            last_name = ?, first_name = ?, patronymic = ?, birth_date = ?, passport_number = ?, 
            passport_series = ?, phone = ?, email = ?, address = ?, 
            salary = ?, hire_date = ?, id_position = (SELECT id FROM Position WHERE name = ?), 
            updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `;
        const params = [
            last_name, first_name, patronymic, birth_date, passport_number, 
            passport_series, phone, email, address, salary, hire_date, position, id
        ];

        db.run(query, params, function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Сотрудник успешно обновлен' });
        });
    });
});

// Уволить сотрудника
app.put('/api/employees/:id/dismiss', (req, res) => {
    const { id } = req.params;
    
    const query = `
    UPDATE Employee 
    SET is_active = 0, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
    `

    db.run(query, [id], (err) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Сотрудник уволен' });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});