const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

const authUsersRoutes = require('./router/auth_users.js').authenticated;
const generalUsersRoutes = require('./router/general_users.js').general;

const app = express();
app.use(express.json());

// 🔹 Configuración de sesión
app.use(
  session({ 
    secret: process.env.SESSION_SECRET || "fingerprint_auth", 
    resave: true, 
    saveUninitialized: true 
  })
);

// 🔹 Middleware de autenticación JWT (solo para rutas protegidas)
function authMiddleware(req, res, next) {
  if (req.session.authorization) {
    const token = req.session.authorization.accessToken;
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || "access", (err, user) => {
      if (err) return res.status(403).json({ message: "User not authenticated!" });
      req.user = user;
      next();
    });
  } else {
    return res.status(403).json({ message: "User not logged in!" });
  }
}

// 🔹 Solo aplicamos el middleware a rutas que requieren autenticación
app.use("/auth/protected", authMiddleware);

// 🔹 Rutas
app.use("/auth", authUsersRoutes);  // login, register, etc
app.use("/", generalUsersRoutes);

const PORT = process.env.PORT || 5000;

// 🔹 Conexión a MySQL
async function main() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  try { //Connection test
    await pool.query("SELECT 1");
    console.log("Connection to MySQL done!");
  } catch (err) {
    console.error("Error connecting to MySQL...", err.message);
    process.exit(1);
  }

  // Guardamos pool en app.locals para usarlo en routers
  app.locals.pool = pool;

  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

main();
