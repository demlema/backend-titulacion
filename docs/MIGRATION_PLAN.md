# Plan de Migración desde Supabase

## 📋 Resumen Ejecutivo

Este documento describe la estrategia para migrar un sistema de biblioteca de **Supabase** hacia una arquitectura self-hosted con **PostgreSQL + NestJS + MinIO**.

## 🎯 Objetivos

1. Migrar datos existentes sin pérdida
2. Mantener compatibilidad de usuarios
3. Minimizar tiempo de inactividad
4. Validar integridad de datos

## 📊 Fases de Migración

### Fase 1: Análisis & Preparación (1-2 días)

#### 1.1 Auditoría de Supabase
```sql
-- Exportar estructura
pg_dump -h supabase-host -U user --schema-only --no-owner > schema.sql

-- Exportar datos
pg_dump -h supabase-host -U user --data-only > data.sql

-- Verificar tablas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

#### 1.2 Validar Esquema
- Mapear tablas Supabase ↔ Prisma
- Identificar columnas personalizadas
- Documentar tipos de datos

#### 1.3 Crear Scripts de Transformación
```typescript
// apps/api/src/scripts/migrate.ts
import { PrismaClient } from '@prisma/client';
import { migrate } from './migrations';

async function runMigration() {
  const prisma = new PrismaClient();
  
  try {
    // Transformar datos
    await migrate(prisma);
    console.log('✅ Migración completada');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

runMigration();
```

### Fase 2: Preparación del Destino (1 día)

#### 2.1 Desplegar Infraestructura
```bash
# Levantar servicios
docker-compose up -d

# Esperar a que PostgreSQL esté listo
sleep 10

# Ejecutar migraciones Prisma
cd apps/api
npm run db:migrate

# Crear estructura base
npm run db:seed
```

#### 2.2 Crear Buckets MinIO
```bash
# Conectarse a MinIO
mc alias set minio http://localhost:9000 minioadmin minioadmin123

# Crear bucket
mc mb minio/biblioteca-files

# Configurar política pública
mc policy set public minio/biblioteca-files
```

### Fase 3: Migración de Datos (2-4 horas)

#### 3.1 Usuarios
```typescript
// Migrar usuarios (hash de contraseñas)
async function migrateUsers(prisma: PrismaClient) {
  const supabaseUsers = await fetchFromSupabase('users');
  
  for (const user of supabaseUsers) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    
    await prisma.user.create({
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        password: hashedPassword,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role || 'USER',
        active: user.active ?? true,
        emailVerified: user.email_verified ?? false,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    });
  }
  
  console.log('✅ Usuarios migrados');
}
```

#### 3.2 Categorías y Autores
```typescript
async function migrateCategories(prisma: PrismaClient) {
  const supabaseCategories = await fetchFromSupabase('categories');
  
  for (const category of supabaseCategories) {
    await prisma.category.create({
      data: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        icon: category.icon,
        active: true,
        createdAt: category.created_at,
        updatedAt: category.updated_at,
      },
    });
  }
}

// Similar para autores
```

#### 3.3 Libros
```typescript
async function migrateBooks(prisma: PrismaClient) {
  const supabaseBooks = await fetchFromSupabase('books');
  
  for (const book of supabaseBooks) {
    await prisma.book.create({
      data: {
        id: book.id,
        isbn: book.isbn,
        title: book.title,
        description: book.description,
        publisher: book.publisher,
        publicationDate: book.publication_date,
        pages: book.pages,
        language: book.language || 'es',
        quantity: book.quantity,
        availableCopies: book.available_copies,
        cover: book.cover,
        categoryId: book.category_id,
        active: true,
        createdAt: book.created_at,
        updatedAt: book.updated_at,
        authors: {
          create: book.author_ids?.map(authorId => ({
            authorId,
          })) || [],
        },
      },
    });
  }
}
```

#### 3.4 Archivos a MinIO
```typescript
async function migrateFiles(
  prisma: PrismaClient,
  s3Client: S3Client,
) {
  const supabaseFiles = await fetchFromSupabase('book_files');
  
  for (const file of supabaseFiles) {
    // Descargar de Supabase
    const fileBuffer = await downloadFromSupabase(file.storage_path);
    
    // Subir a MinIO
    const fileKey = `books/${file.book_id}/${file.id}`;
    await s3Client.send(new PutObjectCommand({
      Bucket: 'biblioteca-files',
      Key: fileKey,
      Body: fileBuffer,
      ContentType: file.mime_type,
    }));
    
    // Crear referencia
    await prisma.bookFile.create({
      data: {
        id: file.id,
        bookId: file.book_id,
        fileName: file.file_name,
        fileSize: BigInt(file.file_size),
        mimeType: file.mime_type,
        fileKey,
        uploadedBy: file.uploaded_by,
        uploadedAt: file.created_at,
      },
    });
  }
}
```

#### 3.5 Préstamos y Reservas
```typescript
async function migrateLoans(prisma: PrismaClient) {
  const supabaseLoans = await fetchFromSupabase('loans');
  
  for (const loan of supabaseLoans) {
    await prisma.loan.create({
      data: {
        id: loan.id,
        userId: loan.user_id,
        bookId: loan.book_id,
        borrowType: loan.borrow_type || 'PHYSICAL',
        status: loan.status,
        borrowDate: loan.borrow_date,
        dueDate: loan.due_date,
        returnDate: loan.return_date,
        renewalCount: loan.renewal_count || 0,
        createdAt: loan.created_at,
        updatedAt: loan.updated_at,
      },
    });
  }
}
```

### Fase 4: Validación (1-2 horas)

#### 4.1 Verificar Integridad
```typescript
async function validateMigration(prisma: PrismaClient) {
  const checks = [
    {
      name: 'Usuarios',
      source: await supabaseCount('users'),
      destination: await prisma.user.count(),
    },
    {
      name: 'Libros',
      source: await supabaseCount('books'),
      destination: await prisma.book.count(),
    },
    {
      name: 'Préstamos',
      source: await supabaseCount('loans'),
      destination: await prisma.loan.count(),
    },
  ];
  
  for (const check of checks) {
    if (check.source === check.destination) {
      console.log(`✅ ${check.name}: ${check.destination} registros`);
    } else {
      console.error(`❌ ${check.name}: Discrepancia!`);
      console.error(`   Supabase: ${check.source}, PostgreSQL: ${check.destination}`);
    }
  }
}
```

#### 4.2 Pruebas de Endpoints
```bash
# Test autenticación
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Test libros
curl http://localhost:3000/api/v1/books

# Test con token
curl http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Fase 5: Cutover (Punto de cambio)

#### 5.1 Ventana de Mantenimiento
```bash
# 1. Pausar aplicación (si está en vivo)
# 2. Ejecutar migración final
# 3. Validar datos
# 4. Cambiar DNS/Load Balancer
# 5. Reanudar aplicación
```

#### 5.2 Rollback Plan
- Mantener Supabase activo por 24-48h
- Backup completo antes de cambio
- Script de restauración rápida

## 🔄 Mapeo de Tablas

| Supabase | Prisma | Notas |
|----------|--------|-------|
| `users` | `User` | Hash contraseña |
| `categories` | `Category` | Generar slug |
| `authors` | `Author` | Mismo esquema |
| `books` | `Book` | Relacionar categoría |
| `book_authors` | `BookAuthor` | M-M junction |
| `book_files` | `BookFile` | Migrar a MinIO |
| `loans` | `Loan` | Validar fechas |
| `reservations` | `Reservation` | Actualizar estados |
| `ratings` | `Rating` | Verificar integridad |

## ⚠️ Consideraciones Importantes

### Seguridad
- [ ] Cambiar JWT_SECRET antes de producción
- [ ] Regenerar contraseñas si es necesario
- [ ] Auditar permisos de usuarios
- [ ] Validar datos sensibles

### Performance
- [ ] Crear índices en tablas grandes
- [ ] Configurar replicas de BD
- [ ] Cache en Redis (futuro)
- [ ] Paginar migraciones masivas

### Compatibilidad
- [ ] IDs UUID vs enteros
- [ ] Zonas horarias (UTC)
- [ ] Codificación (UTF-8)
- [ ] Valores NULL

## 📝 Checklista de Migración

**Pre-Migración**
- [ ] Backup de Supabase
- [ ] Documentar esquema actual
- [ ] Crear ambiente de test
- [ ] Validar scripts de migración

**Migración**
- [ ] Desplegar infraestructura
- [ ] Migrar datos fase a fase
- [ ] Validar integridad
- [ ] Pruebas funcionales

**Post-Migración**
- [ ] Monitoreo 24h
- [ ] Feedback de usuarios
- [ ] Optimización
- [ ] Documentar lecciones

## 📞 Soporte Durante Migración

- Equipo técnico disponible 24/7
- Canales de comunicación activos
- Rollback plan activado
- Monitoreo continuo

---

**Tiempo estimado total:** 5-7 días de trabajo
**Risk Level:** Bajo-Medio (con validación adecuada)
