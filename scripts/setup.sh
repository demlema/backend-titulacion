#!/bin/bash

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🚀 SETUP BIBLIOTECA SYSTEM${NC}"
echo -e "${GREEN}========================================${NC}"

# 1. Verificar dependencias
echo -e "\n${YELLOW}1️⃣  Verificando dependencias...${NC}"
command -v node >/dev/null 2>&1 || { echo -e "${RED}❌ Node.js no está instalado${NC}"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo -e "${RED}❌ npm no está instalado${NC}"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ Docker no está instalado${NC}"; exit 1; }
echo -e "${GREEN}✅ Todas las dependencias están instaladas${NC}"

# 2. Crear archivo .env
echo -e "\n${YELLOW}2️⃣  Configurando variables de entorno...${NC}"
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
    echo -e "${YELLOW}⚠️  IMPORTANTE: Edita el archivo .env con tus valores${NC}"
else
    echo -e "${GREEN}✅ Archivo .env ya existe${NC}"
fi

# 3. Instalar dependencias
echo -e "\n${YELLOW}3️⃣  Instalando dependencias del proyecto...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al instalar dependencias${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Dependencias instaladas${NC}"

# 4. Levantar servicios con Docker
echo -e "\n${YELLOW}4️⃣  Iniciando servicios con Docker...${NC}"
docker-compose up -d
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al iniciar servicios${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Servicios iniciados${NC}"

# 5. Esperar a que PostgreSQL esté listo
echo -e "\n${YELLOW}5️⃣  Esperando a PostgreSQL...${NC}"
sleep 10

# 6. Generar cliente de Prisma
echo -e "\n${YELLOW}6️⃣  Generando cliente de Prisma...${NC}"
cd apps/api
npm run db:generate
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al generar Prisma${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Cliente de Prisma generado${NC}"

# 7. Ejecutar migraciones
echo -e "\n${YELLOW}7️⃣  Ejecutando migraciones...${NC}"
npm run db:migrate:dev
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al ejecutar migraciones${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Migraciones ejecutadas${NC}"

# 8. Seed base de datos
echo -e "\n${YELLOW}8️⃣  Seeding base de datos...${NC}"
npm run db:seed
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al ejecutar seed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Base de datos seeded${NC}"

cd ../..

# 9. Compilar aplicación
echo -e "\n${YELLOW}9️⃣  Compilando aplicación...${NC}"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al compilar${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Aplicación compilada${NC}"

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 ¡Setup completado exitosamente!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "\n${YELLOW}Próximos pasos:${NC}"
echo -e "1. Edita el archivo .env con tus valores"
echo -e "2. Inicia la aplicación: npm run dev"
echo -e "3. Accede a http://localhost:3000/api/docs"
echo -e "\n${YELLOW}Servicios disponibles:${NC}"
echo -e "- API: http://localhost:3000"
echo -e "- Swagger: http://localhost:3000/api/docs"
echo -e "- PostgreSQL: localhost:5432"
echo -e "- MinIO: http://localhost:9001"
echo -e "- MinIO Console: http://minioadmin:minioadmin123@localhost:9001"
