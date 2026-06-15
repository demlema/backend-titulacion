# Sistema de Gestión de Biblioteca

## 🎯 Visión General

Sistema empresarial completo de gestión de biblioteca desarrollado con **NestJS 11**, **PostgreSQL**, **Angular** y **MinIO**, implementando arquitectura limpia, SOLID y patrones de producción.

## 🏗️ Arquitectura

```
biblioteca-system/
├── apps/
│   ├── api/                          # Backend NestJS
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/            # Autenticación & JWT
│   │   │   │   ├── users/           # Gestión de usuarios
│   │   │   │   ├── books/           # Gestión de libros
│   │   │   │   ├── categories/      # Categorías
│   │   │   │   ├── authors/         # Autores
│   │   │   │   ├── files/           # Gestión de archivos (MinIO)
│   │   │   │   └── prisma/          # Servicio Prisma
│   │   │   ├── common/
│   │   │   │   ├── guards/          # JWT & Roles Guards
│   │   │   │   ├── interceptors/    # Response Interceptor
│   │   │   │   ├── filters/         # Exception Filters
│   │   │   │   ├── decorators/      # Custom Decorators
│   │   │   │   └── pipes/           # Validation Pipes
│   │   │   ├── config/              # Configuración
│   │   │   ├── app.module.ts
│   │   │   └── main.ts
│   │   └── package.json
│   │
│   └── web/                          # Frontend Angular (próximamente)
│
├── prisma/
│   ├── schema.prisma                # Esquema de BD
│   └── seed.ts                      # Seed de datos
│
├── docker-compose.yml               # Orquestación de servicios
├── docker/
│   └── Dockerfile.api              # Imagen NestJS
├── scripts/
│   ├── setup.sh                    # Setup Linux/Mac
│   └── setup.bat                   # Setup Windows
├── docs/                            # Documentación
└── .env.example                     # Variables de entorno
```

## 🚀 Tecnologías Principales

### Backend
- **NestJS 11** - Framework empresarial
- **TypeScript** - Tipado estricto
- **PostgreSQL 16** - Base de datos relacional
- **Prisma ORM** - ORM moderna
- **JWT** - Autenticación segura
- **Bcrypt** - Hashing de contraseñas
- **Nodemailer** - Envío de emails
- **MinIO** - Almacenamiento S3-compatible

### DevOps
- **Docker & Docker Compose** - Containerización
- **Turbo** - Monorepo management
- **ESLint & Prettier** - Code quality

## 📋 Requisitos

- Node.js 20+
- Docker & Docker Compose
- Git

## ⚡ Quick Start

### 1. Linux/Mac
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### 2. Windows
```bash
scripts\\setup.bat
```

### 3. Manual
```bash
# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Levantar servicios
docker-compose up -d

# Esperar a que PostgreSQL esté listo
sleep 10

# Setup base de datos
cd apps/api
npm run db:generate
npm run db:migrate:dev
npm run db:seed
cd ../..

# Compilar
npm run build

# Desarrollo
npm run dev
```

## 🔧 Variables de Entorno

```env
# Database
DATABASE_URL=postgresql://biblioteca:biblioteca123@localhost:5432/biblioteca_db

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRATION=24h

# MinIO
MINIO_ENDPOINT=minio:9000
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin123
MINIO_BUCKET=biblioteca-files

# SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# API
API_PORT=3000
NODE_ENV=development
```

## 📊 Modelo Relacional

### Entidades Principales

1. **User** - Usuarios del sistema
   - Roles: ADMIN, LIBRARIAN, USER
   - Email verificación
   - Perfil completo

2. **Book** - Libros
   - ISBN único
   - Categoría y autores (M-M)
   - Estado (AVAILABLE, BORROWED, RESERVED, ARCHIVED)
   - Cantidad y copias disponibles

3. **Category** - Categorías
   - Slug para URLs
   - Relación 1-M con libros

4. **Author** - Autores
   - Relación M-M con libros
   - Datos biográficos

5. **Loan** - Préstamos
   - Fecha de vencimiento
   - Renovaciones permitidas
   - Estado (ACTIVE, RETURNED, OVERDUE)

6. **Reservation** - Reservas
   - Validación de fecha
   - Notificación automática

7. **Rating** - Calificaciones
   - 1-5 stars
   - Verificación de compra

8. **BookFile** - Archivos PDF
   - Integración MinIO
   - Metadata de archivo

## 🔐 Autenticación & Autorización

### Flujo de Autenticación
```
Login → Validar Credenciales → JWT Token → Usuario + Permisos
```

### Guards
- **JwtAuthGuard** - Valida token JWT
- **RolesGuard** - Valida roles de usuario

### Decoradores
- **@Roles()** - Define roles requeridos
- **@CurrentUser()** - Inyecta usuario actual

### Endpoints de Auth
```
POST   /auth/register        - Registro
POST   /auth/login           - Login
POST   /auth/forgot-password - Recuperación
POST   /auth/reset-password  - Reset contraseña
```

## 📚 API REST Endpoints

### Usuarios
```
POST   /users              - Crear usuario (ADMIN, LIBRARIAN)
GET    /users              - Listar usuarios (paginar)
GET    /users/profile      - Perfil actual
GET    /users/:id          - Usuario por ID
PUT    /users/:id          - Actualizar
DELETE /users/:id          - Eliminar (ADMIN)
POST   /users/change-password - Cambiar contraseña
POST   /users/:id/toggle-status - Cambiar estado (ADMIN)
```

### Libros
```
POST   /books              - Crear (ADMIN, LIBRARIAN)
GET    /books              - Listar (paginar)
GET    /books/search?q=    - Buscar
GET    /books/:id          - Detalle
PUT    /books/:id          - Actualizar (ADMIN, LIBRARIAN)
DELETE /books/:id          - Eliminar (ADMIN)

POST   /books/loans        - Crear préstamo
POST   /books/loans/:id/return - Devolver
POST   /books/:id/ratings  - Calificar
POST   /books/:id/reservations - Reservar
DELETE /books/reservations/:id - Cancelar reserva
```

### Categorías
```
POST   /categories         - Crear (ADMIN, LIBRARIAN)
GET    /categories         - Listar
GET    /categories/:id     - Detalle
PUT    /categories/:id     - Actualizar (ADMIN, LIBRARIAN)
DELETE /categories/:id     - Eliminar (ADMIN)
```

### Autores
```
POST   /authors            - Crear (ADMIN, LIBRARIAN)
GET    /authors            - Listar
GET    /authors/:id        - Detalle
PUT    /authors/:id        - Actualizar (ADMIN, LIBRARIAN)
DELETE /authors/:id        - Eliminar (ADMIN)
```

### Archivos
```
POST   /files/books/:id/upload     - Subir PDF (ADMIN, LIBRARIAN)
GET    /files/books/:id            - Listar archivos
GET    /files/:id/download         - Descargar
DELETE /files/:id                  - Eliminar (ADMIN, LIBRARIAN)
```

## 🛡️ Seguridad

- **JWT** - Tokens con expiración
- **Bcrypt** - Hashing de contraseñas (10 salts)
- **Rate Limiting** - 100 req/15min por defecto
- **CORS** - Origen configurable
- **Validación** - DTOs con class-validator
- **Sanitización** - Entrada validada globalmente
- **Logs** - Auditoría de acciones

## 📦 Integración MinIO

MinIO es compatible con S3, permitiendo almacenamiento escalable de PDFs.

```typescript
// Upload
POST /files/books/123/upload (multipart/form-data)

// Download (signed URL)
GET /files/456/download

// Delete
DELETE /files/789
```

### Características
- URLs firmadas (24h)
- Validación de MIME type
- Límite de tamaño (50MB)
- Metadata de archivo
- Eliminación automática de referencias

## 🗄️ Comandos Base de Datos

```bash
# Generar cliente Prisma
npm run db:generate

# Crear migración
npm run db:migrate:dev

# Aplicar migraciones
npm run db:migrate

# Seed datos
npm run db:seed

# Reset (⚠️ destructivo)
npm run db:reset
```

## 🧪 Testing

```bash
npm run test              # Ejecutar tests
npm run test:watch       # Watch mode
npm run test:cov         # Coverage
```

## 📈 Desarrollo

```bash
npm run dev              # Iniciar en watch mode
npm run build            # Compilar
npm run lint             # ESLint
```

## 🌐 Servicios Disponibles

| Servicio | URL | Credenciales |
|----------|-----|---|
| API | http://localhost:3000 | - |
| Swagger | http://localhost:3000/api/docs | - |
| PostgreSQL | localhost:5432 | biblioteca:biblioteca123 |
| MinIO | http://localhost:9000 | - |
| MinIO Console | http://localhost:9001 | minioadmin:minioadmin123 |

## 📋 Plan de Migración desde Supabase

### Fase 1: Preparación
- [ ] Exportar datos de Supabase
- [ ] Validar esquema PostgreSQL
- [ ] Crear script de transformación

### Fase 2: Migración de Datos
- [ ] Usuarios → User (hash contraseñas)
- [ ] Libros → Book + BookAuthor
- [ ] Categorías → Category
- [ ] Archivos → MinIO + BookFile

### Fase 3: Validación
- [ ] Verificar integridad de datos
- [ ] Testing de endpoints
- [ ] Performance checks

### Fase 4: Despliegue
- [ ] Backup de datos
- [ ] Switchover de servicios
- [ ] Monitoreo

## 🚢 Despliegue a Producción

### Con Docker
```bash
docker build -f docker/Dockerfile.api -t biblioteca-api:latest .
docker run -d -p 3000:3000 --env-file .env biblioteca-api:latest
```

### Con Railway/Render/Heroku
```bash
# Configurar variables de entorno
# Conectar repositorio
# Automático push → deploy
```

### Consideraciones
- [ ] JWT_SECRET fuerte (min 32 caracteres)
- [ ] CORS configurado correctamente
- [ ] Base de datos backup automático
- [ ] MinIO en bucket separado
- [ ] Email SMTP configurado
- [ ] Logs centralizados
- [ ] Monitoreo activo

## 📞 Soporte

- Email: support@biblioteca.com
- GitHub Issues: [Reportar bug](https://github.com)
- Documentación: [Link a Wiki]

## 📄 Licencia

MIT © 2024 Biblioteca System

## 👥 Contribuidores

- Tu nombre - Backend
- ...

---

**Última actualización:** Junio 2024
**Versión:** 1.0.0
