# Proceval API Backend

API REST para sistema de evaluación de procesos y hallazgos construido con Fastify y MongoDB.

## 🚀 Tecnologías

- **Fastify** - Framework web rápido y eficiente
- **MongoDB** + **Mongoose** - Base de datos y ODM
- **JWT** - Autenticación y autorización
- **Socket.io** - Comunicación en tiempo real
- **Swagger** - Documentación automática de API
- **Bcrypt** - Hash de contraseñas
- **Multer** - Manejo de archivos

## 📁 Estructura del proyecto

```
backend/
├── src/
│   ├── config/          # Configuraciones (DB, Swagger)
│   ├── controllers/     # Controladores de rutas
│   ├── middleware/      # Middlewares (auth, validation)
│   ├── models/          # Modelos de MongoDB
│   ├── routes/          # Definición de rutas
│   ├── schemas/         # Esquemas de validación
│   ├── services/        # Lógica de negocio
│   ├── utils/           # Utilidades (JWT, uploads)
│   └── app.js           # Punto de entrada
├── tests/               # Tests unitarios e integración
├── uploads/             # Archivos subidos
└── docs/                # Documentación adicional
```

## 🔧 Instalación

1. **Instalar dependencias:**
```bash
npm install
```

2. **Configurar variables de entorno:**
```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

3. **Iniciar MongoDB:**
```bash
# Con Docker
docker run -d -p 27017:27017 --name mongodb mongo

# O instalar localmente
```

4. **Ejecutar en desarrollo:**
```bash
npm run dev
```

## 📚 Documentación

- **Swagger UI**: `http://localhost:3000/docs`
- **Health Check**: `http://localhost:3000/health`

## 🔐 Autenticación

La API usa **JWT Bearer tokens**:

```bash
# Login
POST /api/v1/auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}

# Usar token en headers
Authorization: Bearer <your-jwt-token>
```

## 👥 Roles del Sistema

- **ADMIN**: Control total del sistema
- **EVALUADOR**: Crear/gestionar hallazgos y planes
- **RESPONSABLE**: Gestionar sus procesos asignados

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch
```

## 📋 Scripts disponibles

- `npm start` - Producción
- `npm run dev` - Desarrollo con nodemon  
- `npm test` - Ejecutar tests
- `npm run lint` - Linter ESLint
- `npm run lint:fix` - Fix automático

## 🌐 Endpoints principales

### Autenticación
- `POST /api/v1/auth/login` - Iniciar sesión
- `POST /api/v1/auth/refresh` - Renovar token
- `GET /api/v1/auth/me` - Perfil usuario

### Usuarios (ADMIN)
- `GET /api/v1/users` - Listar usuarios
- `POST /api/v1/users` - Crear usuario
- `PATCH /api/v1/users/:id` - Editar usuario

### Hallazgos
- `GET /api/v1/findings` - Listar hallazgos
- `POST /api/v1/findings` - Crear hallazgo
- `PATCH /api/v1/findings/:id` - Actualizar

### Planes y Tareas
- `POST /api/v1/plans` - Crear plan
- `POST /api/v1/plans/:id/tasks` - Crear tarea
- `PATCH /api/v1/plans/:id/tasks/:taskId` - Actualizar tarea

Ver documentación completa en `/docs`

## 🔄 WebSockets

Eventos disponibles:
- `finding:created`, `finding:updated`
- `plan:created`, `plan:updated`  
- `task:created`, `task:updated`
- `comment:created`, `chat:message`
- `notify:user`

## 🚨 Variables de entorno requeridas

```env
MONGO_URI=mongodb://localhost:27017/proceval
JWT_SECRET=your-super-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
PORT=3000
CORS_ORIGIN=http://localhost:4200
```