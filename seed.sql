-- Script para crear tabla users e insertar usuario de prueba
USE INVENTARIO;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

-- Insertar usuario de prueba (usuario: admin, contraseña en texto plano para prueba rápida)
-- Nota: en producción las contraseñas deben estar hasheadas con bcrypt
INSERT INTO users (username, password) VALUES ('admin', 'admin123')
ON DUPLICATE KEY UPDATE password = 'admin123';

-- Ver usuarios creados
SELECT id, username FROM users;
