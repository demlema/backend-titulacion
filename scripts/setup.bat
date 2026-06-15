@echo off
REM Script de instalación para Windows

setlocal enabledelayedexpansion

echo.
echo ========================================
echo 🚀 SETUP BIBLIOTECA SYSTEM
echo ========================================

REM 1. Verificar dependencias
echo.
echo 1️⃣  Verificando dependencias...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js no está instalado
    exit /b 1
)
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ npm no está instalado
    exit /b 1
)
where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Docker no está instalado
    exit /b 1
)
echo ✅ Todas las dependencias están instaladas

REM 2. Crear archivo .env
echo.
echo 2️⃣  Configurando variables de entorno...
if not exist .env (
    copy .env.example .env
    echo ✅ Archivo .env creado
    echo ⚠️  IMPORTANTE: Edita el archivo .env con tus valores
) else (
    echo ✅ Archivo .env ya existe
)

REM 3. Instalar dependencias
echo.
echo 3️⃣  Instalando dependencias del proyecto...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Error al instalar dependencias
    exit /b 1
)
echo ✅ Dependencias instaladas

REM 4. Levantar servicios con Docker
echo.
echo 4️⃣  Iniciando servicios con Docker...
call docker-compose up -d
if %errorlevel% neq 0 (
    echo ❌ Error al iniciar servicios
    exit /b 1
)
echo ✅ Servicios iniciados

REM 5. Esperar a que PostgreSQL esté listo
echo.
echo 5️⃣  Esperando a PostgreSQL...
timeout /t 10

REM 6. Generar cliente de Prisma
echo.
echo 6️⃣  Generando cliente de Prisma...
cd apps\api
call npm run db:generate
if %errorlevel% neq 0 (
    echo ❌ Error al generar Prisma
    exit /b 1
)
echo ✅ Cliente de Prisma generado

REM 7. Ejecutar migraciones
echo.
echo 7️⃣  Ejecutando migraciones...
call npm run db:migrate:dev
if %errorlevel% neq 0 (
    echo ❌ Error al ejecutar migraciones
    exit /b 1
)
echo ✅ Migraciones ejecutadas

REM 8. Seed base de datos
echo.
echo 8️⃣  Seeding base de datos...
call npm run db:seed
if %errorlevel% neq 0 (
    echo ❌ Error al ejecutar seed
    exit /b 1
)
echo ✅ Base de datos seeded

cd ..\..

REM 9. Compilar aplicación
echo.
echo 9️⃣  Compilando aplicación...
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Error al compilar
    exit /b 1
)
echo ✅ Aplicación compilada

echo.
echo ========================================
echo 🎉 ¡Setup completado exitosamente!
echo ========================================
echo.
echo Próximos pasos:
echo 1. Edita el archivo .env con tus valores
echo 2. Inicia la aplicación: npm run dev
echo 3. Accede a http://localhost:3000/api/docs
echo.
echo Servicios disponibles:
echo - API: http://localhost:3000
echo - Swagger: http://localhost:3000/api/docs
echo - PostgreSQL: localhost:5432
echo - MinIO: http://localhost:9001
echo - MinIO Console: http://minioadmin:minioadmin123@localhost:9001
echo.

pause
