# Proyecto Inventario (plantilla)

Proyecto con frontend (HTML/CSS/JS) y backend mínimo en Node.js para autenticar contra MySQL.

Requisitos:
- Node.js instalado
- MySQL accesible con una tabla `users` que tenga columnas `username` y `password`.

Pasos rápidos:
1. Copiar `.env.example` a `.env` y editar los valores (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
2. Instalar dependencias:

```powershell
npm install
```

3. Iniciar servidor:

```powershell
npm start
```

4. Abrir en el navegador: `http://localhost:3000`

Credenciales de ejemplo (si ya existen en tu BD): usa los que tengas en la tabla `users`.

Sesión en frontend:
- La respuesta de `/api/login` es solo JSON. El frontend guarda el objeto `user` devuelto en `localStorage` (clave `user`) para mantener la sesión de forma simple.
- El `dashboard.html` lee ese JSON y muestra `Bienvenido, <username>`. El botón "Cerrar sesión" elimina la clave y redirige al login.

Notas de seguridad:
- El servidor intenta validar contraseñas con `bcrypt`. Si tu tabla tiene contraseñas en texto plano, el backend también las comparará directamente por compatibilidad.
- En producción: usar cookies seguras o tokens, HTTPS, y nunca almacenar información sensible en `localStorage`.

Registro (crear usuario):
- El servidor expone `POST /api/register` para crear usuarios nuevos. El endpoint espera JSON `{ "username": "...", "password": "..." }`.
- La contraseña se hashea con `bcrypt` antes de guardarse en la tabla `users`.

Ejemplo con `curl` para crear un usuario:

```powershell
curl -X POST http://localhost:3000/api/register -H "Content-Type: application/json" -d "{ \"username\": \"nuevo\", \"password\": \"mipass123\" }"
```

Respuesta exitosa (201):

```json
{ "success": true, "message": "Usuario creado" }
```

Nota: Si quieres una página de registro en el frontend, puedo agregarla (form y consumo de `/api/register`).


