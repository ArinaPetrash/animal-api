const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Путь к файлу базы данных
const dbPath = path.join(__dirname, 'animals.db');

// Создаем и настраиваем базу данных
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Ошибка подключения к SQLite:', err.message);
    } else {
        console.log('✅ Подключение к SQLite успешно!');

        // Создаем таблицу если не существует
        db.run(`CREATE TABLE IF NOT EXISTS Animals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            species TEXT NOT NULL,
            age INTEGER,
            weight REAL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('❌ Ошибка создания таблицы:', err.message);
            } else {
                console.log('✅ Таблица Animals готова!');

                // Проверяем есть ли данные
                db.get("SELECT COUNT(*) as count FROM Animals", (err, row) => {
                    if (!err) {
                        console.log(`📊 Животных в базе: ${row.count}`);

                        // Если таблица пустая, добавляем тестовые данные
                        if (row.count === 0) {
                            const animals = [
                                ['Барсик', 'Кот', 3, 4.5],
                                ['Шарик', 'Собака', 5, 12.0],
                                ['Кеша', 'Попугай', 2, 0.3],
                                ['Муся', 'Кошка', 4, 3.8]
                            ];

                            const stmt = db.prepare("INSERT INTO Animals (name, species, age, weight) VALUES (?, ?, ?, ?)");
                            animals.forEach(animal => {
                                stmt.run(animal, (err) => {
                                    if (err) {
                                        console.error('Ошибка добавления данных:', err);
                                    }
                                });
                            });
                            stmt.finalize();
                            console.log('✅ Тестовые данные добавлены!');
                        }
                    }
                });
            }
        });
    }
});

// Главная страница
app.get('/', (req, res) => {
    res.json({
        message: '✅ Animal API работает!',
        database: 'SQLite (файловая база данных)',
        advantages: [
            'Не требует установки сервера',
            'База данных в одном файле',
            'Полная поддержка SQL',
            'Идеально для разработки'
        ],
        endpoints: {
            getAllAnimals: 'GET /api/animals',
            getAnimalById: 'GET /api/animals/1',
            createAnimal: 'POST /api/animals',
            updateAnimal: 'PUT /api/animals/1',
            deleteAnimal: 'DELETE /api/animals/1'
        }
    });
});

// GET /api/animals - Получить всех животных
app.get('/api/animals', (req, res) => {
    db.all("SELECT * FROM Animals ORDER BY id", (err, rows) => {
        if (err) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при получении животных',
                error: err.message
            });
        } else {
            res.json({
                success: true,
                data: rows,
                count: rows.length
            });
        }
    });
});

// GET /api/animals/:id - Получить животное по ID
app.get('/api/animals/:id', (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            message: 'Некорректный ID животного'
        });
    }

    db.get("SELECT * FROM Animals WHERE id = ?", [id], (err, row) => {
        if (err) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при получении животного',
                error: err.message
            });
        } else if (!row) {
            res.status(404).json({
                success: false,
                message: 'Животное не найдено'
            });
        } else {
            res.json({
                success: true,
                data: row
            });
        }
    });
});

// POST /api/animals - Создать новое животное
app.post('/api/animals', (req, res) => {
    const { name, species, age, weight } = req.body;

    if (!name || !species) {
        return res.status(400).json({
            success: false,
            message: 'Имя и вид животного обязательны'
        });
    }

    db.run(
        "INSERT INTO Animals (name, species, age, weight) VALUES (?, ?, ?, ?)",
        [name, species, age || null, weight || null],
        function(err) {
            if (err) {
                res.status(500).json({
                    success: false,
                    message: 'Ошибка при создании животного',
                    error: err.message
                });
            } else {
                // Получаем созданную запись
                db.get("SELECT * FROM Animals WHERE id = ?", [this.lastID], (err, row) => {
                    if (err) {
                        res.status(500).json({
                            success: false,
                            message: 'Животное создано, но ошибка при получении данных',
                            error: err.message
                        });
                    } else {
                        res.status(201).json({
                            success: true,
                            message: 'Животное успешно создано',
                            data: row
                        });
                    }
                });
            }
        }
    );
});

// PUT /api/animals/:id - Обновить животное
app.put('/api/animals/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { name, species, age, weight } = req.body;

    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            message: 'Некорректный ID животного'
        });
    }

    // Сначала проверим существование животного
    db.get("SELECT * FROM Animals WHERE id = ?", [id], (err, row) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Ошибка при проверке животного',
                error: err.message
            });
        }

        if (!row) {
            return res.status(404).json({
                success: false,
                message: 'Животное не найдено'
            });
        }

        // Обновляем данные
        db.run(
            "UPDATE Animals SET name = ?, species = ?, age = ?, weight = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [
                name || row.name,
                species || row.species,
                age !== undefined ? age : row.age,
                weight !== undefined ? weight : row.weight,
                id
            ],
            function(err) {
                if (err) {
                    res.status(500).json({
                        success: false,
                        message: 'Ошибка при обновлении животного',
                        error: err.message
                    });
                } else {
                    // Получаем обновленную запись
                    db.get("SELECT * FROM Animals WHERE id = ?", [id], (err, updatedRow) => {
                        if (err) {
                            res.status(500).json({
                                success: false,
                                message: 'Животное обновлено, но ошибка при получении данных',
                                error: err.message
                            });
                        } else {
                            res.json({
                                success: true,
                                message: 'Животное успешно обновлено',
                                data: updatedRow
                            });
                        }
                    });
                }
            }
        );
    });
});

// DELETE /api/animals/:id - Удалить животное
app.delete('/api/animals/:id', (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            message: 'Некорректный ID животного'
        });
    }

    // Сначала получим данные животного для ответа
    db.get("SELECT * FROM Animals WHERE id = ?", [id], (err, row) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Ошибка при получении животного',
                error: err.message
            });
        }

        if (!row) {
            return res.status(404).json({
                success: false,
                message: 'Животное не найдено'
            });
        }

        // Удаляем животное
        db.run("DELETE FROM Animals WHERE id = ?", [id], function(err) {
            if (err) {
                res.status(500).json({
                    success: false,
                    message: 'Ошибка при удалении животного',
                    error: err.message
                });
            } else {
                res.json({
                    success: true,
                    message: 'Животное успешно удалено',
                    data: row
                });
            }
        });
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🚀 Animal API запущен с SQLite!');
    console.log('='.repeat(60));
    console.log('📊 База данных: animals.db (файл в папке src)');
    console.log('💡 SQLite - идеально для разработки');
    console.log('='.repeat(60));
    console.log('🌐 Главная: http://localhost:3000');
    console.log('🐾 Все животные: http://localhost:3000/api/animals');
    console.log('🔍 Животное по ID: http://localhost:3000/api/animals/1');
    console.log('='.repeat(60));
});

// Корректное закрытие базы данных при завершении
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Ошибка закрытия БД:', err.message);
        } else {
            console.log('✅ База данных закрыта');
        }
        process.exit(0);
    });
});