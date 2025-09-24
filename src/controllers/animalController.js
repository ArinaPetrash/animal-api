const animalModel = require('../models/animalModel');

class AnimalController {
    async getAllAnimals(req, res) {
        try {
            const animals = await animalModel.getAllAnimals();
            res.json({
                success: true,
                data: animals,
                count: animals.length
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при получении животных',
                error: error.message
            });
        }
    }

    async getAnimalById(req, res) {
        try {
            const { id } = req.params;
            const animal = await animalModel.getAnimalById(parseInt(id));

            if (!animal) {
                return res.status(404).json({
                    success: false,
                    message: 'Животное не найдено'
                });
            }

            res.json({
                success: true,
                data: animal
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при получении животного',
                error: error.message
            });
        }
    }

    async createAnimal(req, res) {
        try {
            const { name, species, age, weight } = req.body;

            if (!name || !species) {
                return res.status(400).json({
                    success: false,
                    message: 'Имя и вид животного обязательны'
                });
            }

            const newAnimal = await animalModel.createAnimal({
                name,
                species,
                age: age || null,
                weight: weight || null
            });

            res.status(201).json({
                success: true,
                message: 'Животное успешно создано',
                data: newAnimal
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при создании животного',
                error: error.message
            });
        }
    }

    async updateAnimal(req, res) {
        try {
            const { id } = req.params;
            const { name, species, age, weight } = req.body;

            const existingAnimal = await animalModel.getAnimalById(parseInt(id));
            if (!existingAnimal) {
                return res.status(404).json({
                    success: false,
                    message: 'Животное не найдено'
                });
            }

            const updatedAnimal = await animalModel.updateAnimal(parseInt(id), {
                name: name || existingAnimal.name,
                species: species || existingAnimal.species,
                age: age !== undefined ? age : existingAnimal.age,
                weight: weight !== undefined ? weight : existingAnimal.weight
            });

            res.json({
                success: true,
                message: 'Животное успешно обновлено',
                data: updatedAnimal
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при обновлении животного',
                error: error.message
            });
        }
    }

    async deleteAnimal(req, res) {
        try {
            const { id } = req.params;

            const existingAnimal = await animalModel.getAnimalById(parseInt(id));
            if (!existingAnimal) {
                return res.status(404).json({
                    success: false,
                    message: 'Животное не найдено'
                });
            }

            const isDeleted = await animalModel.deleteAnimal(parseInt(id));

            if (isDeleted) {
                res.json({
                    success: true,
                    message: 'Животное успешно удалено'
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'Не удалось удалить животное'
                });
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Ошибка при удалении животного',
                error: error.message
            });
        }
    }
}

module.exports = new AnimalController();