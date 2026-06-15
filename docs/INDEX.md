# 📚 Sistema de Gestión de Biblioteca - Índice Completo

## 🎯 Visión General

**Biblioteca System** es un sistema empresarial completo de gestión de biblioteca desarrollado con tecnologías modernas y en arquitectura de producción.

## 📖 Documentación Organizada

### ⚡ Inicio Rápido
- **[QUICK_START.md](QUICK_START.md)** - Instala y corre en 5 minutos

### 🏗️ Arquitectura & Diseño
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Diseño del sistema, patrones, capas
- **[README.md](README.md)** - Documentación técnica completa

### 🔧 Configuración & Instalación
- **[.env.example](../.env.example)** - Variables de entorno
- **[docker-compose.yml](../docker-compose.yml)** - Orquestación de servicios
- **[package.json](../package.json)** - Dependencias del proyecto

### 📡 API REST
- **[API_ENDPOINTS.md](API_ENDPOINTS.md)** - Todos los endpoints documentados
- **[Swagger UI](http://localhost:3000/api/docs)** - Documentación interactiva

### 🗄️ Base de Datos
- **[prisma/schema.prisma](../prisma/schema.prisma)** - Esquema relacional
- **[prisma/seed.ts](../prisma/seed.ts)** - Datos de prueba

### 🚀 Despliegue & DevOps
- **[DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)** - Despliegue a producción
- **[MIGRATION_PLAN.md](MIGRATION_PLAN.md)** - Migración desde Supabase

### 👨‍💻 Código Fuente
```
apps/api/src/
├── modules/              # Características de negocio
│   ├── auth/            # Autenticación & JWT
│   ├── users/           # Gestión de usuarios
│   ├── books/           # Gestión de libros
│   ├── categories/      # Categorías
│   ├── authors/         # Autores
│   ├── files/           # Archivos & MinIO
│   └── prisma/          # ORM
├── common/              # Código compartido
│   ├── guards/          # JWT, Roles
│   ├── interceptors/    # Response transform
│   ├── filters/         # Exception handling
│   ├── decorators/      # Custom decorators
│   └── pipes/           # Validation
├── config/              # Configuración
└── app.module.ts        # Módulo principal
```

## 🎓 Guías de Uso

### Para Desarrolladores Backend

1. **[QUICK_START.md](QUICK_START.md)** - Setup inicial
2. **[ARCHITECTURE.md](ARCHITECTURE.md)** - Entender la estructura
3. **[API_ENDPOINTS.md](API_ENDPOINTS.md)** - Referencia de endpoints
4. **[README.md](README.md)** - Detalles técnicos

### Para DevOps/SRE

1. **[DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)** - Cómo desplegar
2. **[MIGRATION_PLAN.md](MIGRATION_PLAN.md)** - Migración de datos
3. **[README.md](README.md)** - Variables de entorno

### Para Desarrollo Frontend

1. **[QUICK_START.md](QUICK_START.md)** - Setup del proyecto
2. **[API_ENDPOINTS.md](API_ENDPOINTS.md)** - Endpoints disponibles
3. **[apps/web/README.md](../apps/web/README.md)** - Frontend Angular

### Para Operaciones

1. **[DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)** - Monitoreo y alertas
2. **[README.md](README.md)** - Troubleshooting

## 🔑 Características Principales

### ✅ Autenticación & Seguridad
- JWT con expiración
- Bcrypt hashing (10 salts)
- Role-based access control (RBAC)
- Rate limiting (100 req/15min)
- CORS configurable

### ✅ Gestión de Libros
- CRUD completo
- Búsqueda por título/ISBN
- Categorías y autores (M-M)
- Calificaciones y reseñas
- Estados: AVAILABLE, BORROWED, RESERVED, ARCHIVED

### ✅ Sistema de Préstamos
- Préstamos físicos y digitales
- Fecha de vencimiento automática
- Renovación de préstamos
- Seguimiento de devoluciones
- Notificaciones (próximamente)

### ✅ Gestión de Usuarios
- Perfiles completos
- Tres roles: ADMIN, LIBRARIAN, USER
- Cambio de contraseña
- Recuperación por email

### ✅ Almacenamiento de Archivos
- Integración MinIO (S3-compatible)
- Subida de PDFs
- Descargas con URL firmada (24h)
- Validación de tipo MIME
- Límite de tamaño (50MB)

### ✅ Operaciones
- Docker Compose para fácil setup
- PostgreSQL 16 con replicación
- Backups automáticos
- Migraciones Prisma
- Health checks

## 📊 Tecnologías

### Backend
```
NestJS 11        Framework empresarial
TypeScript 5.3   Lenguaje tipado
PostgreSQL 16    Base de datos
Prisma 5.7       ORM moderna
JWT              Autenticación
Bcrypt           Hashing
Nodemailer       Emails
MinIO            S3-compatible
```

### DevOps
```
Docker           Containerización
Docker Compose   Orquestación
PostgreSQL       Persistencia
MinIO            Almacenamiento
```

### Frontend (Próximamente)
```
Angular 17       Framework UI
Material Design  Componentes
RxJS 7           Async
```

## 🚀 Inicio Rápido (Resumen)

```bash
# 1. Setup (3-5 min)
chmod +x scripts/setup.sh
./scripts/setup.sh

# 2. Desarrollo (mientras se ejecuta)
npm run dev

# 3. Acceder
http://localhost:3000/api/docs

# 4. Credenciales de prueba
Email: admin@biblioteca.com
Password: Admin123!
```

## 📈 Siguientes Pasos

### Phase 1: Validación
- [ ] Pruebar todos los endpoints
- [ ] Verificar autenticación JWT
- [ ] Probar subida de archivos a MinIO

### Phase 2: Frontend
- [ ] Crear UI con Angular 17
- [ ] Componentes de login
- [ ] Lista de libros con Material Table

### Phase 3: Producción
- [ ] Desplegar con Docker
- [ ] Configurar CI/CD
- [ ] Setup de monitoreo
- [ ] Plan de backups

### Phase 4: Optimización
- [ ] Redis para caching
- [ ] CDN para archivos
- [ ] Índices de BD optimizados

## 💻 Desarrollo Local

```bash
# Instalar
npm install

# Desarrollo con watch
npm run dev

# Build
npm run build

# Tests
npm run test

# Linting
npm run lint

# Base de datos
npm run db:migrate:dev
npm run db:seed
```

## 🐳 Docker

```bash
# Levantar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f api

# Apagar
docker-compose down

# Limpiar todo
docker-compose down -v
```

## 📞 Contacto & Soporte

### Documentación
- API: http://localhost:3000/api/docs (Swagger)
- Repos: [GitHub](https://github.com)

### Troubleshooting
- Ver [QUICK_START.md](QUICK_START.md#-troubleshooting)
- Ver [README.md](README.md) sección "Soporte"

### Equipo
- Backend: Tu nombre
- Frontend: Tu nombre
- DevOps: Tu nombre

## 📋 Checklista de Configuración

**Pre-Desarrollo**
- [ ] Node 20+ instalado
- [ ] Docker instalado
- [ ] Git configurado
- [ ] Clonar repositorio

**Setup**
- [ ] Ejecutar setup.sh / setup.bat
- [ ] Esperar a que finalice (~10 min)
- [ ] Verificar servicios corriendo
- [ ] Verificar BD con datos

**Validación**
- [ ] `npm run dev` sin errores
- [ ] Swagger accesible
- [ ] Login funciona
- [ ] Crear libro de prueba

**Documentación**
- [ ] Leer [README.md](README.md)
- [ ] Leer [ARCHITECTURE.md](ARCHITECTURE.md)
- [ ] Revisar [API_ENDPOINTS.md](API_ENDPOINTS.md)

## 🎯 Objetivos del Proyecto

✅ Sistema empresarial de biblioteca
✅ Arquitectura limpia y SOLID
✅ Código listo para producción
✅ Completamente documentado
✅ Migración desde Supabase
✅ Escalable horizontalmente
✅ Seguro y auditable

## 📚 Recursos Externos

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma ORM](https://www.prisma.io)
- [PostgreSQL 16](https://www.postgresql.org)
- [MinIO Documentation](https://docs.min.io)
- [JWT.io](https://jwt.io)
- [Docker Docs](https://docs.docker.com)

## ✨ Características Implementadas

- ✅ CRUD de usuarios
- ✅ CRUD de libros
- ✅ Sistema de categorías
- ✅ Gestión de autores
- ✅ Autenticación JWT
- ✅ Roles y permisos
- ✅ Préstamos de libros
- ✅ Reservas de libros
- ✅ Calificaciones
- ✅ Archivos (MinIO)
- ✅ Validación global
- ✅ Exception handling
- ✅ Rate limiting
- ✅ Swagger docs
- ✅ Docker setup
- ✅ Prisma migrations
- ✅ Seed data

---

**Última actualización:** Junio 2024
**Versión:** 1.0.0
**Licencia:** MIT

**¿Necesitas ayuda?** Lee [QUICK_START.md](QUICK_START.md)
