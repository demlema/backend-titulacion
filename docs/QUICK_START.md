# 🚀 QUICK START - Sistema de Gestión de Biblioteca

## ⚡ 5 Minutos para Empezar

### Requisitos Previos
- Node.js 20+
- Docker & Docker Compose
- Git

### Paso 1: Descargar e Instalar (2 min)

**Linux/Mac:**
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

**Windows:**
```bash
scripts\setup.bat
```

### Paso 2: Esperar Servicios (1 min)

El script automáticamente:
- ✅ Instala dependencias
- ✅ Levanta PostgreSQL
- ✅ Levanta MinIO
- ✅ Genera cliente Prisma
- ✅ Ejecuta migraciones
- ✅ Seed base de datos

### Paso 3: Iniciar Desarrollo (2 min)

```bash
npm run dev
```

### Acceder a Servicios

| Servicio | URL | Usuario/Contraseña |
|----------|-----|-------------------|
| API | http://localhost:3000 | - |
| **Docs** 📚 | http://localhost:3000/api/docs | - |
| PostgreSQL | localhost:5432 | biblioteca / biblioteca123 |
| MinIO Console | http://localhost:9001 | minioadmin / minioadmin123 |

## 🔐 Login por Defecto

Usuario admin creado automáticamente:
```
Email: admin@biblioteca.com
Password: Admin123!
```

## 📚 Documentación Completa

```
docs/
├── README.md                    ← Documentación principal
├── QUICK_START.md              ← Este archivo
├── ARCHITECTURE.md             ← Arquitectura del sistema
├── API_ENDPOINTS.md            ← Todos los endpoints REST
├── MIGRATION_PLAN.md           ← Migración desde Supabase
└── DEPLOYMENT_STRATEGY.md      ← Despliegue a producción
```

## 🎯 Siguientes Pasos

### 1. Personalizar Variables de Entorno
```bash
# Editar .env con tus valores
nano .env
```

### 2. Explorar API
```bash
# Ir a http://localhost:3000/api/docs
# Probar endpoints interactivamente
```

### 3. Crear Primer Libro
```bash
curl -X POST http://localhost:3000/api/v1/categories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Categoría",
    "description": "Descripción",
    "icon": "📚"
  }'
```

### 4. Iniciar Desarrollo Frontend
```bash
cd apps/web
npm install
npm start
```

## 🐛 Troubleshooting

### Puerto 3000 en Uso
```bash
# Cambiar puerto en .env
API_PORT=3001
```

### PostgreSQL No Conecta
```bash
# Verificar contenedor
docker-compose ps

# Ver logs
docker-compose logs postgres

# Reiniciar
docker-compose down
docker-compose up -d
```

### Cambios no se Reflejan
```bash
# El servidor está en watch mode
# Edita archivos en apps/api/src/
# Se recompila automáticamente
```

## 📦 Estructura Rápida

```
backend/
├── apps/api/src/
│   ├── modules/
│   │   ├── auth/           ← Autenticación
│   │   ├── users/          ← Usuarios
│   │   ├── books/          ← Libros (main)
│   │   ├── categories/     ← Categorías
│   │   ├── authors/        ← Autores
│   │   └── files/          ← Archivos (MinIO)
│   ├── common/             ← Guards, Interceptors
│   └── main.ts             ← Entrada
├── prisma/
│   └── schema.prisma       ← BD Schema
└── docker-compose.yml      ← Servicios
```

## 🚢 Despliegue a Producción

```bash
# Leer guía completa
cat docs/DEPLOYMENT_STRATEGY.md

# Opciones rápidas:
# 1. Docker Compose (VPS)
# 2. Kubernetes (Escalable)
# 3. Railway/Render (Managed)
```

## 💡 Comandos Útiles

```bash
# Desarrollo
npm run dev              # Start en watch mode

# Construcción
npm run build           # Build para producción

# Base de Datos
npm run db:migrate:dev  # Crear migración
npm run db:seed         # Seed datos iniciales
npm run db:reset        # ⚠️ Limpiar BD completamente

# Docker
docker-compose up -d    # Levantar servicios
docker-compose down     # Apagar servicios
docker-compose logs -f  # Ver logs en vivo

# Testing
npm run test            # Ejecutar tests
npm run test:cov        # Coverage

# Linting
npm run lint            # Verificar código
```

## 🔗 Enlaces Rápidos

- [GitHub Repository](https://github.com)
- [API Documentation](http://localhost:3000/api/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/16/)
- [NestJS Docs](https://docs.nestjs.com)
- [Prisma Docs](https://www.prisma.io/docs/)
- [MinIO Docs](https://docs.min.io/)

## 📞 Soporte

### Errores Comunes

**Error: "ENOENT: no such file or directory"**
```bash
npm install
npm run build
```

**Error: "Database connection failed"**
```bash
# Verificar que PostgreSQL esté corriendo
docker-compose ps postgres
```

**Error: "CORS error"**
- Verificar CORS_ORIGIN en .env
- Por defecto: * (todos los orígenes)

### Documentación Interna

- [Arquitectura Detallada](./docs/ARCHITECTURE.md)
- [Plan de Migración](./docs/MIGRATION_PLAN.md)
- [Todos los Endpoints](./docs/API_ENDPOINTS.md)

## ✅ Checklist de Setup

- [ ] Clonar repositorio
- [ ] Ejecutar setup (sh/bat)
- [ ] Verificar servicios corriendo
- [ ] Acceder a http://localhost:3000/api/docs
- [ ] Login con admin@biblioteca.com
- [ ] Crear primer libro
- [ ] Explorar endpoints en Swagger

## 🎉 ¡Listo!

Ya tienes un **sistema de biblioteca empresarial** corriendo con:

✅ **NestJS 11** - Backend robusto
✅ **PostgreSQL 16** - Base de datos
✅ **JWT Auth** - Seguridad
✅ **MinIO** - Almacenamiento de PDFs
✅ **Swagger** - Documentación API
✅ **Docker** - Containerizado
✅ **Prisma** - ORM moderna

**Próximo paso:** Leer [README.md](./docs/README.md) completo para características avanzadas.

---

**Tiempo total:** ~5-10 minutos
**Soporte:** Lee la documentación o abre un issue
