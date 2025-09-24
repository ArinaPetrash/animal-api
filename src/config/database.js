const sql = require('mssql');

const dbConfig = {
    server: 'DESKTOP-VP224BA',
    database: 'AnimalDB',
    options: {
        trustedConnection: true,
        trustServerCertificate: true,
        encrypt: false
    }
};

const poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(pool => {
        console.log('✅ Подключение к SQL Server успешно!');
        return pool;
    })
    .catch(err => {
        console.error('❌ Ошибка подключения к SQL Server:', err.message);
        process.exit(1);
    });

module.exports = {
    sql, poolPromise
};