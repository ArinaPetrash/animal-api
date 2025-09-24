-- Создание базы данных (если не существует)
IF NOT EXISTS(SELECT * FROM sys.databases WHERE name = 'AnimalDB')
BEGIN
    CREATE DATABASE AnimalDB;
END
GO

USE AnimalDB;
GO

-- Создание таблицы животных (если не существует)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Animals' AND xtype='U')
BEGIN
    CREATE TABLE Animals (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(100) NOT NULL,
        species NVARCHAR(100) NOT NULL,
        age INT,
        weight DECIMAL(10,2),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
    );

    -- Вставка тестовых данных
    INSERT INTO Animals (name, species, age, weight) VALUES
    ('Барсик', 'Кот', 3, 4.5),
    ('Шарик', 'Собака', 5, 12.0),
    ('Кеша', 'Попугай', 2, 0.3),
    ('Муся', 'Кошка', 4, 3.8);

    PRINT 'Таблица Animals создана и заполнена тестовыми данными';
END
ELSE
BEGIN
    PRINT 'Таблица Animals уже существует';
END
GO