// importaciones
const express = require('express');
const multer = require('multer');
const { parse } = require('csv-parse');
const { Pool } = require('pg');
const fs = require('fs');
const { MongoClient } = require('mongodb');

// configuraciones
const app = express();
const upload = multer({ dest: 'uploads/' });
app.use(express.json());

// conexión PostgreSQL
const pool = new Pool({
    user: 'user_andrescortes',
    host: '157.180.40.190',
    password: 'scORHWprCvp26Gz1zwPQgSsokHyPC2',
    database: 'simulacro_sofiaarenas',
    port: 5432,
});

// conexión MongoDB
const uri = 'mongodb://admin:scORHWprCvp26Gz1zwPQgSsokHyPC2@157.180.40.190:27017/?authSource=admin';
const client = new MongoClient(uri);

let logsCollection;
async function connectDB() {
    try {
        await client.connect();
        console.log('MongoDB conectado ✓');
        const db = client.db('auditoria_sofia');
        logsCollection = db.collection('logs');
        console.log('Colección logs lista ✓');
    } catch (error) {
        console.log('Error MongoDB:', error);
    }
}
connectDB();

// función de auditoría
async function saveLog(action, tabla, detalle) {
    try {
        await logsCollection.insertOne({
            action,
            tabla,
            detalle,
            created_at: new Date()
        });
        console.log(`Log guardado: ${action} en ${tabla}`);
    } catch (error) {
        console.log('Error guardando log:', error);
    }
}

// ==================== UPLOADS ====================

app.post('/api/upload/author', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.author_id},'${r.name}')`).join(',');
                    await pool.query(`INSERT INTO author (author_id,name) VALUES ${values}`);
                    saveLog('INSERT', 'author', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

app.post('/api/upload/position', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.position_id},'${r.name}')`).join(',');
                    await pool.query(`INSERT INTO position (position_id,name) VALUES ${values}`);
                    saveLog('INSERT', 'position', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

app.post('/api/upload/category', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.category_id},'${r.name}')`).join(',');
                    await pool.query(`INSERT INTO category (category_id,name) VALUES ${values}`);
                    saveLog('INSERT', 'category', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

app.post('/api/upload/publisher', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.publisher_id},'${r.name}')`).join(',');
                    await pool.query(`INSERT INTO publisher (publisher_id,name) VALUES ${values}`);
                    saveLog('INSERT', 'publisher', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

app.post('/api/upload/customers', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.customers_id},'${r.name}','${r.last_name}','${r.phone}','${r.email}')`).join(',');
                    await pool.query(`INSERT INTO customers (customers_id,name,last_name,phone,email) VALUES ${values}`);
                    saveLog('INSERT', 'customers', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

app.post('/api/upload/employee', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.employee_id},'${r.name}',${r.position_id})`).join(',');
                    await pool.query(`INSERT INTO employee (employee_id,name,position_id) VALUES ${values}`);
                    saveLog('INSERT', 'employee', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

app.post('/api/upload/books', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.book_id},'${r.name}',${r.anio},${r.price},${r.author_id},${r.category_id},${r.publisher_id})`).join(',');
                    await pool.query(`INSERT INTO books (book_id,name,anio,price,author_id,category_id,publisher_id) VALUES ${values}`);
                    saveLog('INSERT', 'books', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

function toPostgresDate(dateStr) {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month}-${day}`;
}

app.post('/api/upload/loan', upload.single('archivo'), (req, res) => {
    const rows = [];
    fs.createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true, bom: true }))
        .on('data', row => rows.push(row))
        .on('end', async () => {
            try {
                if (rows.length) {
                    const values = rows.map(r => `(${r.loan_id},'${toPostgresDate(r.loan_date)}','${toPostgresDate(r.return_date)}',${r.customers_id},${r.employee_id},${r.book_id})`).join(',');
                    await pool.query(`INSERT INTO loan (loan_id,loan_date,return_date,customers_id,employee_id,book_id) VALUES ${values}`);
                    saveLog('INSERT', 'loan', `${rows.length} registros insertados`);
                }
                res.json({ ok: true, total: rows.length });
            } catch {
                res.status(500).json({ error: 'Error insertando datos' });
            }
        });
});

// ==================== CRUD loan ====================

app.get('/api/loan', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT l.loan_id, l.loan_date, l.return_date,
                   c.name AS customer_name, c.last_name AS customer_last_name,
                   e.name AS employee_name, b.name AS book_name
            FROM loan l
            INNER JOIN customers c ON l.customers_id = c.customers_id
            INNER JOIN employee e ON l.employee_id = e.employee_id
            INNER JOIN books b ON l.book_id = b.book_id
            ORDER BY l.loan_id
        `);
        saveLog('SELECT', 'loan', 'Consulta todos los préstamos');
        res.json({ ok: true, data: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener préstamos' });
    }
});

app.get('/api/loan/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT l.loan_id, l.loan_date, l.return_date,
                   c.name AS customer_name, c.last_name AS customer_last_name,
                   e.name AS employee_name, b.name AS book_name
            FROM loan l
            INNER JOIN customers c ON l.customers_id = c.customers_id
            INNER JOIN employee e ON l.employee_id = e.employee_id
            INNER JOIN books b ON l.book_id = b.book_id
            WHERE l.loan_id = $1
        `, [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });
        saveLog('SELECT', 'loan', `Consulta loan_id: ${id}`);
        res.json({ ok: true, data: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener el préstamo' });
    }
});

app.post('/api/loan/create', async (req, res) => {
    try {
        const { loan_id, loan_date, return_date, customers_id, employee_id, book_id } = req.body;
        await pool.query(`
            INSERT INTO loan (loan_id,loan_date,return_date,customers_id,employee_id,book_id)
            VALUES ($1,$2,$3,$4,$5,$6)
        `, [loan_id, loan_date, return_date, customers_id, employee_id, book_id]);
        saveLog('INSERT', 'loan', `loan_id creado: ${loan_id}`);
        res.json({ ok: true, message: 'Préstamo creado correctamente' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al crear el préstamo' });
    }
});

app.put('/api/loan/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { loan_date, return_date, customers_id, employee_id, book_id } = req.body;
        const result = await pool.query(`
            UPDATE loan SET loan_date=$1, return_date=$2, customers_id=$3, employee_id=$4, book_id=$5
            WHERE loan_id=$6
        `, [loan_date, return_date, customers_id, employee_id, book_id, id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });
        saveLog('UPDATE', 'loan', `loan_id actualizado: ${id}`);
        res.json({ ok: true, message: 'Préstamo actualizado correctamente' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al actualizar el préstamo' });
    }
});

app.delete('/api/loan/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`DELETE FROM loan WHERE loan_id=$1`, [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });
        saveLog('DELETE', 'loan', `loan_id eliminado: ${id}`);
        res.json({ ok: true, message: 'Préstamo eliminado correctamente' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al eliminar el préstamo' });
    }
});

app.get('/api/author', (req, res)=>{
    pool.query('SELECT * FROM author',
        (err, result) => {
            if(err){
                console.log(err);
                return res.status(500).send('Internal error');
            }
            res.json(result.rows);
        }   
    )
})


// ==================== LOGS ====================

app.get('/logs', async (req, res) => {
    try {
        const logs = await logsCollection
            .find()
            .sort({ created_at: -1 })
            .toArray();
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo logs' });
    }
});

app.listen(3022, () => {
    console.log('http://localhost:3022');
});