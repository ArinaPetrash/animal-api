const { poolPromise, sql } = require('../config/database');

class AnimalModel {
    async getAllAnimals() {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .query('SELECT * FROM Animals ORDER BY created_at DESC');
            return result.recordset;
        } catch (err) {
            throw err;
        }
    }

    async getAnimalById(id) {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('SELECT * FROM Animals WHERE id = @id');
            return result.recordset[0];
        } catch (err) {
            throw err;
        }
    }

    async createAnimal(animalData) {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('name', sql.NVarChar(100), animalData.name)
                .input('species', sql.NVarChar(100), animalData.species)
                .input('age', sql.Int, animalData.age)
                .input('weight', sql.Decimal(10,2), animalData.weight)
                .query(`
                    INSERT INTO Animals (name, species, age, weight) 
                    OUTPUT INSERTED.* 
                    VALUES (@name, @species, @age, @weight)
                `);
            return result.recordset[0];
        } catch (err) {
            throw err;
        }
    }

    async updateAnimal(id, animalData) {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .input('name', sql.NVarChar(100), animalData.name)
                .input('species', sql.NVarChar(100), animalData.species)
                .input('age', sql.Int, animalData.age)
                .input('weight', sql.Decimal(10,2), animalData.weight)
                .query(`
                    UPDATE Animals 
                    SET name = @name, species = @species, age = @age, weight = @weight, 
                        updated_at = GETDATE()
                    OUTPUT INSERTED.*
                    WHERE id = @id
                `);
            return result.recordset[0];
        } catch (err) {
            throw err;
        }
    }

    async deleteAnimal(id) {
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('id', sql.Int, id)
                .query('DELETE FROM Animals WHERE id = @id');
            return result.rowsAffected[0] > 0;
        } catch (err) {
            throw err;
        }
    }
}

module.exports = new AnimalModel();