# Animal API 🐾

RESTful API для управления базой данных животных. Проект разработан с использованием Node.js, Express и SQLite.

## 📋 Функциональность

API предоставляет полный CRUD (Create, Read, Update, Delete) для управления животными:

# Получить всех животных
irm http://localhost:3000/api/animals

# Получить животное по ID
irm http://localhost:3000/api/animals/1

# Создать новое животное
irm -Uri "http://localhost:3000/api/animals" -Method Post -ContentType "application/json" -Body '{"name":"TEST","species":"TEST","age":1}'

# Удалить животное
irm -Uri "http://localhost:3000/api/animals/1" -Method Delete

## 🛠 Технологии

- **Backend**: Node.js + Express.js
- **База данных**: SQLite3
- **Порт**: 3000
- **Кодировка**: UTF-8

## 📦 Установка и запуск

## Установка зависимостей
npm install

## Запуск приложения
npm start