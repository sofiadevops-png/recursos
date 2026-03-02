//para que el id sea autoicrementable apartir del ultimo que yo puse y que no los ponga por defecto pg
// se ejecuta en pg
SELECT setval('author_author_id_seq', (SELECT MAX(author_id) FROM author));
SELECT setval('publisher_publisher_id_seq', (SELECT MAX(publisher_id) FROM publisher));
SELECT setval('category_category_id_seq', (SELECT MAX(category_id) FROM category));
SELECT setval('positon_position_id_seq', (SELECT MAX(position_id) FROM position));
SELECT setval('customers_customers_id_seq', (SELECT MAX(customers_id) FROM customers));
SELECT setval('employee_employee_id_seq', (SELECT MAX(employee_id) FROM employee));
SELECT setval('books_book_id_seq', (SELECT MAX(book_id) FROM books));
SELECT setval('loan_loan_id_seq', (SELECT MAX(loan_id) FROM loan));

//CRUD

//GET (los va a leer todos)

Método: GET
URL: 
Body: none ← no necesita nada
Dale Send y te trae todos los préstamos


//GET (para leer por id)

Método: GET
URL: http://localhost:3025/api/loan/999 ← el ID va en la URL
Body: none
Dale Send y te trae solo ese préstamo


// PUT (UPDATE)

Método: PUT
URL: http://localhost:3025/api/loan/999 ← el ID que quieres modificar va en la URL
Body → raw → JSON

{
    "loan_date": "2024-02-01",
    "return_date": "2024-02-15",
    "customers_id": 1,
    "employee_id": 2,
    "book_id": 5
}

El loan_id no va en el body, ya va en la URL


//DELETE

Método: DELETE
URL: http://localhost:3025/api/loan/999 ← el ID que quieres eliminar va en la URL
Body: none ← no necesita nada
Dale Send y elimina ese préstamo


//QUERYS

//////////////////SELECT (BASIC)

SELECT columna1, columna2   -- qué quieres ver
FROM tabla                  -- de dónde
WHERE condicion             -- filtro (opcional)
ORDER BY columna DESC/ASC   -- ordenar (opcional)
LIMIT 5;                    -- cuántos resultados (opcional)

////////////////////INNER JOIN

//Es la más importante. Sirve para combinar dos tablas usando una columna en común.

SELECT a.columna, b.columna
FROM tabla1 a
INNER JOIN tabla2 b ON a.id = b.id;


//Regla de oro: el ON siempre une la primary key de una tabla con la foreign key de otra.

//Ejemplo real:

SELECT b.name AS libro, a.name AS autor
FROM books b
INNER JOIN author a ON b.author_id = a.author_id;


//Aquí b y a son alias, son apodos para no escribir el nombre completo de la tabla cada vez.


//////////////////////LEFT JOIN - Traer todo aunque no tenga relación

//La diferencia con INNER JOIN es que LEFT JOIN trae todos los registros de la tabla izquierda aunque no 
//tengan coincidencia en la tabla derecha. En ese caso rellena con NULL.


SELECT c.name, l.loan_id
FROM customers c
LEFT JOIN loan l ON c.customers_id = l.customers_id;


//Esto trae todos los clientes, incluso los que nunca han pedido un libro. Esos tendrán loan_id = NULL.


///////////////////GROUP BY + funciones de agregación

//Se usa para agrupar resultados y hacer cálculos sobre cada grupo.
//Las funciones más importantes son:

COUNT(*)        -- cuenta registros
SUM(columna)    -- suma valores
AVG(columna)    -- promedio
MAX(columna)    -- valor máximo
MIN(columna)    -- valor mínimo

Ejemplo real:

SELECT e.name AS empleado, COUNT(l.loan_id) AS total_prestamos
FROM loan l
INNER JOIN employee e ON l.employee_id = e.employee_id
GROUP BY e.name;


//Regla de oro: todo lo que pongas en el SELECT que no sea una función de agregación, obligatoriamente tiene que estar en el GROUP BY.


////////////////HAVING - Filtrar grupos

//Es como el WHERE pero para grupos. Se usa siempre después del GROUP BY.

SELECT e.name, COUNT(l.loan_id) AS total
FROM loan l
INNER JOIN employee e ON l.employee_id = e.employee_id
GROUP BY e.name
HAVING COUNT(l.loan_id) > 5;  -- solo empleados con más de 5 préstamos


//Diferencia clave:

WHERE filtra antes de agrupar
HAVING filtra después de agrupar


////////////////////Subconsultas

//Es una query dentro de otra query. Se usa cuando necesitas un resultado para usarlo como condición.


SELECT name 
FROM books
WHERE price > (SELECT AVG(price) FROM books);

//Esto primero calcula el promedio de precios, y luego trae solo los libros que cuestan más que ese promedio.


//////////////////WITH (CTE) - Consultas con nombre

//Sirve para dividir una query muy compleja en partes con nombre, haciendo el código más legible. Es como crear una tabla temporal.


WITH ventas_por_empleado AS (
    SELECT employee_id, COUNT(*) AS total
    FROM loan
    GROUP BY employee_id
)
SELECT e.name, v.total
FROM ventas_por_empleado v
INNER JOIN employee e ON v.employee_id = e.employee_id;


//Primero define el bloque WITH, luego lo usas como si fuera una tabla normal.




////////ORDEN

SELECT      -- 1. qué columnas mostrar
FROM        -- 2. de qué tabla
JOIN        -- 3. unir con otras tablas
WHERE       -- 4. filtrar filas
GROUP BY    -- 5. agrupar
HAVING      -- 6. filtrar grupos
ORDER BY    -- 7. ordenar
LIMIT;      -- 8. limitar resultados



1. Libros después del año 2000 ordenados por precio
sqlSELECT b.name AS libro, a.name AS autor, c.name AS categoria, b.price AS precio
FROM books b
INNER JOIN author a ON b.author_id = a.author_id
INNER JOIN category c ON b.category_id = c.category_id
WHERE b.anio > 2000
ORDER BY b.price DESC;

2. Préstamos no devueltos aún
sqlSELECT c.name AS nombre, c.last_name AS apellido, 
       b.name AS libro, l.loan_date AS fecha_prestamo
FROM loan l
INNER JOIN customers c ON l.customers_id = c.customers_id
INNER JOIN books b ON l.book_id = b.book_id
WHERE l.return_date > CURRENT_DATE;

3. Cuántos libros prestó cada empleado con su cargo
sqlSELECT e.name AS empleado, p.name AS cargo, COUNT(l.loan_id) AS total_prestamos
FROM loan l
INNER JOIN employee e ON l.employee_id = e.employee_id
INNER JOIN position p ON e.position_id = p.position_id
GROUP BY e.name, p.name
ORDER BY total_prestamos DESC;

4. Detalle completo de préstamos del último año
sqlSELECT c.name AS cliente, c.last_name AS apellido,
       b.name AS libro, a.name AS autor,
       pub.name AS editorial, e.name AS empleado,
       l.loan_date AS fecha_prestamo
FROM loan l
INNER JOIN customers c ON l.customers_id = c.customers_id
INNER JOIN books b ON l.book_id = b.book_id
INNER JOIN author a ON b.author_id = a.author_id
INNER JOIN publisher pub ON b.publisher_id = pub.publisher_id
INNER JOIN employee e ON l.employee_id = e.employee_id
WHERE l.loan_date >= CURRENT_DATE - INTERVAL '1 year';

5. Top 3 autores más prestados
sqlSELECT a.name AS autor, COUNT(l.loan_id) AS veces_prestado
FROM loan l
INNER JOIN books b ON l.book_id = b.book_id
INNER JOIN author a ON b.author_id = a.author_id
GROUP BY a.name
ORDER BY veces_prestado DESC
LIMIT 3;

6. Categorías que NUNCA tuvieron un libro prestado
sqlSELECT c.name AS categoria
FROM category c
LEFT JOIN books b ON c.category_id = b.category_id
LEFT JOIN loan l ON b.book_id = l.book_id
WHERE l.loan_id IS NULL;

7. Cliente que más libros pidió con su libro favorito y empleado frecuente
sqlWITH cliente_top AS (
    SELECT customers_id, COUNT(*) AS total
    FROM loan
    GROUP BY customers_id
    ORDER BY total DESC
    LIMIT 1
),
libro_favorito AS (
    SELECT l.customers_id, l.book_id, COUNT(*) AS veces
    FROM loan l
    INNER JOIN cliente_top ct ON l.customers_id = ct.customers_id
    GROUP BY l.customers_id, l.book_id
    ORDER BY veces DESC
    LIMIT 1
),
empleado_frecuente AS (
    SELECT l.customers_id, l.employee_id, COUNT(*) AS veces
    FROM loan l
    INNER JOIN cliente_top ct ON l.customers_id = ct.customers_id
    GROUP BY l.customers_id, l.employee_id
    ORDER BY veces DESC
    LIMIT 1
)
SELECT c.name AS cliente, c.last_name AS apellido,
       b.name AS libro_favorito, a.name AS autor,
       e.name AS empleado_frecuente
FROM cliente_top ct
INNER JOIN customers c ON ct.customers_id = c.customers_id
INNER JOIN libro_favorito lf ON ct.customers_id = lf.customers_id
INNER JOIN books b ON lf.book_id = b.book_id
INNER JOIN author a ON b.author_id = a.author_id
INNER JOIN empleado_frecuente ef ON ct.customers_id = ef.customers_id
INNER JOIN employee e ON ef.employee_id = e.employee_id;

8. Ranking de empleados por cargo con libro y cliente más frecuente
sqlWITH prestamos_empleado AS (
    SELECT e.employee_id, e.name AS empleado, p.name AS cargo,
           COUNT(l.loan_id) AS total_prestamos
    FROM loan l
    INNER JOIN employee e ON l.employee_id = e.employee_id
    INNER JOIN position p ON e.position_id = p.position_id
    GROUP BY e.employee_id, e.name, p.name
),
libro_top AS (
    SELECT DISTINCT ON (l.employee_id) 
           l.employee_id, b.name AS libro_mas_prestado
    FROM loan l
    INNER JOIN books b ON l.book_id = b.book_id
    GROUP BY l.employee_id, b.name
    ORDER BY l.employee_id, COUNT(*) DESC
),
cliente_top AS (
    SELECT DISTINCT ON (l.employee_id) 
           l.employee_id, c.name AS cliente_frecuente, c.last_name
    FROM loan l
    INNER JOIN customers c ON l.customers_id = c.customers_id
    GROUP BY l.employee_id, c.name, c.last_name
    ORDER BY l.employee_id, COUNT(*) DESC
)
SELECT pe.empleado, pe.cargo, pe.total_prestamos,
       lt.libro_mas_prestado,
       ct.cliente_frecuente || ' ' || ct.last_name AS cliente_frecuente
FROM prestamos_empleado pe
INNER JOIN libro_top lt ON pe.employee_id = lt.employee_id
INNER JOIN cliente_top ct ON pe.employee_id = ct.employee_id
ORDER BY pe.total_prestamos DESC;

9. Libros prestados por TODOS los empleados al menos una vez
sqlSELECT b.name AS libro
FROM books b
INNER JOIN loan l ON b.book_id = l.book_id
INNER JOIN employee e ON l.employee_id = e.employee_id
GROUP BY b.book_id, b.name
HAVING COUNT(DISTINCT l.employee_id) = (SELECT COUNT(*) FROM employee);

10. Promedio de días de devolución por categoría
sqlSELECT c.name AS categoria,
       ROUND(AVG(l.return_date - l.loan_date), 2) AS promedio_dias
FROM loan l
INNER JOIN books b ON l.book_id = b.book_id
INNER JOIN category c ON b.category_id = c.category_id
GROUP BY c.name
HAVING AVG(l.return_date - l.loan_date) > 10
ORDER BY promedio_dias DESC;


const express = require('express')
const mysql = require('mysql2')

const app = express();

app.use(express.json())

const pool = mysql.createPool({
  host: "157.180.40.190", // servidor MySQL
  user: "root", // usuario
  password: "scORHWprCvp26Gz1zwPQgSsokHyPC2", // contraseña
  database: "db_ismael", // base de datos
  waitForConnections: true, // si no hay conexiones, esperar
  connectionLimit: 10, // máximo de conexiones simultáneas
  queueLimit: 0, // sin límite de cola
});

app.get('/users', (req, res)=>{
    pool.query('SELECT * FROM users_2',
        (err, result) => {
            if(err){
                console.log(err);
                return res.status(500).send('Internal error');
            }
            res.json(result);
        }   
    )
})


//post
app.post('/users', (req, res)=>{
    const {nombre} = req.body
    
    if(!nombre){
        return res.status(400).send("bad request");
    }

    pool.query(
        'INSERT INTO users_2 (name) VALUES (?)');

})

app.listen(3000, () => {
    console.log("bien http://localhost:3000");
});

//get
//app.get('/', (req, res)=>{
//    res.send('holA DESDE ESPRESS')
//});

//post
//app.post('/create', (req, res)=>{
//    const {nombre, edad} = req.body;
//  res.send(usuario: ${nombre} edad: ${edad});
//})





/////////////FRONT
<!DOCTYPE html>
<html>
<head>
    <title>Biblioteca</title>
</head>
<body>
    <h1>Préstamos</h1>
    <button onclick="obtenerPrestamos()">Ver préstamos</button>
    <div id="resultado"></div>

    <script>
        async function obtenerPrestamos() {
            const response = await fetch('http://localhost:3025/api/loan');
            const data = await response.json();
            
            document.getElementById('resultado').innerHTML = 
                data.data.map(p => `<p>${p.book_name} - ${p.customer_name}</p>`).join('');
        }
    </script>
</body>
</html>

⚠️ Pero antes de conectar cualquier front necesitas agregar CORS a tu servidor
Sin esto el navegador va a bloquear las peticiones al backend. Agrega esto en tu server.js:
bashnpm install cors
javascript// Agrega este import arriba
const cors = require('cors');

// Agrega esta línea después de app.use(express.json())
app.use(cors());