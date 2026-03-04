require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'inventario',
  waitForConnections: true,
  connectionLimit: 10
};

let pool;
async function initDB() {
  pool = mysql.createPool(dbConfig);
  try {
    const conn = await pool.getConnection();
    conn.release();
    console.log('Conexión a MySQL OK');
  } catch (err) {
    console.error('Error al conectar a MySQL:', err.message);
    process.exit(1);
  }
}

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ success: false, message: 'Faltan credenciales' });
  try {
    const [rows] = await pool.query('SELECT username, password FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ success: false, message: 'Usuario o contraseña inválidos' });
    const user = rows[0];
    const hash = user.password;
    let match = false;
    try {
      match = await bcrypt.compare(password, hash);
    } catch (e) {
      match = false;
    }
    // Fallback: si no coincide con bcrypt, comparar texto plano (por compatibilidad)
    if (!match) match = password === hash;
    if (!match) return res.status(401).json({ success: false, message: 'Usuario o contraseña inválidos' });
    // éxito
    return res.json({ success: true, message: 'Acceso concedido', user: { username: user.username } });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Error interno' });
  }
});

// Endpoint de registro: guarda contraseña hasheada con bcrypt
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ success: false, message: 'Faltan credenciales' });
  if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres' });
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) return res.status(409).json({ success: false, message: 'El usuario ya existe' });
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);
    await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hash]);
    return res.status(201).json({ success: true, message: 'Usuario creado' });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Error interno' });
  }
});

// OBTENER TABLA LOS ARTÍCULOS

app.get("/api/articulos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM articulos");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});


// REGISTRAR MOVIMIENTO

app.post("/api/movimientos", async (req, res) => {
  const { articulo_id, tipo, cantidad } = req.body;

  if (!articulo_id || !tipo || !cantidad) {
    return res.status(400).json({ message: "Datos incompletos" });
  }

  try {
    // 1️⃣ Buscar cantidad actual
    const [rows] = await pool.query(
      "SELECT cantidad FROM articulos WHERE codart_id = ?",
      [articulo_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Artículo no encontrado" });
    }

    let nuevaCantidad = rows[0].cantidad || 0;

    if (tipo === "Ingreso") {
      nuevaCantidad += cantidad;
    } else if (tipo === "Salida") {
      if (cantidad > nuevaCantidad) {
        return res.status(400).json({ message: "Stock insuficiente" });
      }
      nuevaCantidad -= cantidad;
    } else {
      return res.status(400).json({ message: "Tipo inválido" });
    }

    // 2️⃣ Actualizar cantidad en la tabla articulos
    await pool.query(
      "UPDATE articulos SET cantidad = ? WHERE codart_id = ?",
      [nuevaCantidad, articulo_id]
    );

    // 3️⃣ Registrar movimiento
    await pool.query(
      "INSERT INTO movimientos (articulo_id, tipo, cantidad, fecha) VALUES (?, ?, ?, NOW())",
      [articulo_id, tipo, cantidad]
    );

    res.json({ message: "Movimiento registrado correctamente" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

initDB().then(() => {
  app.listen(PORT, () => console.log(`Servidor iniciado en http://localhost:${PORT}`));
});

