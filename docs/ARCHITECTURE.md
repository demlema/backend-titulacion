# Arquitectura del Sistema Biblioteca

## 🏗️ Arquitectura en Capas

```
┌─────────────────────────────────────┐
│      Frontend (Angular 17)           │  Presentation Layer
│   - Componentes Material Design      │
│   - RxJS Observables                 │
│   - Reactive Forms                   │
└──────────────┬──────────────────────┘
               │
               │ HTTP REST API
               │
┌──────────────▼──────────────────────┐
│   NestJS API Gateway                 │  API Layer
│   - Controllers                      │
│   - Guards (JWT, Roles)              │
│   - Interceptors                     │
│   - Exception Filters                │
│   - Validation Pipes                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Application Layer                  │  Service Layer
│   - Services (Auth, Books, Users)    │
│   - Business Logic                   │
│   - Data Transformation              │
│   - Email Service                    │
│   - File Service                     │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Data Access Layer                  │  Persistence
│   - Prisma ORM                       │
│   - DTOs & Entities                  │
│   - Repository Pattern               │
└──────────────┬──────────────────────┘
               │
      ┌────────┴────────────────┐
      │                         │
┌─────▼─────┐           ┌──────▼──────┐
│ PostgreSQL│           │    MinIO    │
│ Database  │           │  S3-like    │
└───────────┘           └─────────────┘
```

## 📦 Estructura de Módulos

```
AppModule
├── ConfigurationModule (Validación env)
├── ThrottlerModule (Rate limiting)
├── AuthModule
│   ├── AuthController
│   ├── AuthService
│   ├── JwtModule
│   └── PrismaModule
├── UsersModule
│   ├── UsersController
│   ├── UsersService
│   └── PrismaModule
├── BooksModule
│   ├── BooksController
│   ├── BooksService
│   └── PrismaModule
├── CategoriesModule
│   ├── CategoriesController
│   ├── CategoriesService
│   └── PrismaModule
├── AuthorsModule
│   ├── AuthorsController
│   ├── AuthorsService
│   └── PrismaModule
├── FilesModule
│   ├── FilesController
│   ├── FilesService (MinIO)
│   └── PrismaModule
└── PrismaModule (Singleton)
```

## 🔐 Flujo de Autenticación

```
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │ POST /auth/login (email, password)
       ▼
┌──────────────────────┐
│ AuthController       │
│ ├─ Validar DTO      │
│ └─ Llamar AuthService
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ AuthService          │
│ ├─ Buscar usuario   │
│ ├─ Comparar bcrypt   │
│ └─ Generar JWT       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ JwtService           │
│ └─ Firmar token      │
└──────┬───────────────┘
       │
       ▼ { token, user }
┌─────────────┐
│   Cliente   │
└─────────────┘

Requests posteriores:
┌─────────────────────────┐
│ GET /api/protected      │
│ Authorization: Bearer.. │
└────────┬────────────────┘
         │
         ▼
┌──────────────────────┐
│ JwtAuthGuard         │
│ ├─ Extraer token    │
│ ├─ Verificar firma   │
│ └─ Validar payload   │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│ RolesGuard           │
│ └─ Verificar rol     │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│ Controller/Service   │
│ └─ Procesar request  │
└──────────────────────┘
```

## 🔄 Ciclo de Vida de un Request

```
1. HTTP Request llega a NestJS
   ↓
2. Aplicar Middlewares globales
   ↓
3. Enrutar a Controller correspondiente
   ↓
4. Aplicar Guards (JwtAuthGuard, RolesGuard)
   ↓
5. Aplicar Pipes de Validación
   ├─ Validar DTO (class-validator)
   ├─ Transformar datos
   └─ Sanitizar entrada
   ↓
6. Ejecutar Handler del Controller
   ↓
7. Aplicar Interceptors
   ├─ Transform response
   ├─ Logging
   └─ Error handling
   ↓
8. Aplicar Exception Filters (si hay error)
   ↓
9. Enviar respuesta HTTP
```

## 💾 Modelo de Datos Relacional

```
User (1) ─────────────┐
   │                  ├─ (M) Loan
   │                  │
   │                  ├─ (M) Reservation
   │                  │
   │                  ├─ (M) Rating
   │                  │
   │                  └─ (M) WishList

Category (1) ─────┐
                  └─ (M) Book

Author (M) ◄─────► (M) Book
           BookAuthor
           (junction table)

Book (1) ───┬──────────────┐
            │              │
            ├─ (M) Loan    │
            │              │
            ├─ (M) Reservation
            │              │
            ├─ (M) Rating  │
            │              │
            ├─ (M) BookFile
            │              │
            └─ (M) WishList
```

## 🛡️ Capas de Seguridad

```
┌─────────────────────────────────────┐
│ 1. CORS                             │ Comunicación segura
│    - Origen validado                │ entre cliente-servidor
└─────────────────────────────────────┘
                 ▼
┌─────────────────────────────────────┐
│ 2. JWT Authentication               │ Autenticación de usuario
│    - Token con expiración           │
│    - Payload firmado                │
└─────────────────────────────────────┘
                 ▼
┌─────────────────────────────────────┐
│ 3. Role-Based Access Control        │ Autorización
│    - Guard valida roles             │
│    - Decorador @Roles()             │
└─────────────────────────────────────┘
                 ▼
┌─────────────────────────────────────┐
│ 4. Input Validation                 │ Prevenir inyecciones
│    - DTOs con class-validator       │
│    - Sanitización de entrada        │
│    - Whitelist/Blacklist            │
└─────────────────────────────────────┘
                 ▼
┌─────────────────────────────────────┐
│ 5. Rate Limiting                    │ Prevenir abuso
│    - 100 req/15min por defecto      │
│    - Throttler Guard                │
└─────────────────────────────────────┘
                 ▼
┌─────────────────────────────────────┐
│ 6. Data Encryption                  │ Contraseñas hasheadas
│    - Bcrypt (10 salts)              │
│    - PostgreSQL SSL                 │
│    - MinIO HTTPS (prod)             │
└─────────────────────────────────────┘
                 ▼
┌─────────────────────────────────────┐
│ 7. Audit Logging                    │ Rastreo de acciones
│    - AuditLog table                 │
│    - IP, usuario, acción            │
└─────────────────────────────────────┘
```

## 🔀 Patrones de Diseño Implementados

### 1. Repository Pattern
```typescript
interface IRepository<T> {
  create(data): Promise<T>;
  findAll(): Promise<T[]>;
  findOne(id): Promise<T>;
  update(id, data): Promise<T>;
  delete(id): Promise<void>;
}
```

### 2. Dependency Injection
```typescript
constructor(
  private prisma: PrismaService,
  private jwtService: JwtService,
  private configService: ConfigService,
) {}
```

### 3. DTO (Data Transfer Object)
```typescript
export class CreateBookDto {
  @IsString()
  title: string;

  @IsISBN()
  isbn: string;
  // ...
}
```

### 4. Guard Pattern
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'LIBRARIAN')
async create(@Body() dto: CreateBookDto) {
  // ...
}
```

### 5. Interceptor Pattern
```typescript
@UseInterceptors(ResponseInterceptor)
async getBooks() {
  // Response transformado automáticamente
}
```

### 6. Factory Pattern
```typescript
JwtModule.registerAsync({
  useFactory: (config: ConfigService) => ({
    secret: config.get('JWT_SECRET'),
  }),
  inject: [ConfigService],
})
```

## 📊 Flow de un CRUD Completo

### Crear Libro
```
POST /books ──────────────────────────┐
                                      ▼
                        BooksController.create()
                                      ▼
                        CreateBookDto validation
                                      ▼
                        BooksService.create()
                                      ▼
                        Validar categoría existe
                                      ▼
                        Prisma.book.create()
                                      ▼
                        INSERT INTO books ...
                                      ▼
                        ResponseInterceptor
                                      ▼
                        { statusCode: 201, data: {...} }
```

### Buscar Libro
```
GET /books/uuid ─────────────────────┐
                                      ▼
                        BooksController.findOne()
                                      ▼
                        BooksService.findOne()
                                      ▼
                        Prisma.book.findUnique()
                                      ▼
                        SELECT * FROM books WHERE id=?
                                      ▼
                        Verificar existe
                                      ▼
                        Include relations (category, authors, ratings)
                                      ▼
                        ResponseInterceptor
                                      ▼
                        { statusCode: 200, data: {...} }
```

## 🚀 Escalabilidad

### Horizontal (Múltiples instancias)
```
┌──────────────────────────────────┐
│          Load Balancer           │
│          (Nginx/HAProxy)         │
└───┬──────────────────────────┬───┘
    │                          │
    ▼                          ▼
┌─────────────┐        ┌─────────────┐
│  NestJS #1  │        │  NestJS #2  │
│  :3000      │        │  :3001      │
└─────────────┘        └─────────────┘
    │                          │
    └──────────────┬───────────┘
                   ▼
        ┌─────────────────────┐
        │  Shared Database    │
        │  PostgreSQL 16      │
        │  (Read Replicas)    │
        └─────────────────────┘
```

### Vertical (Mejores recursos)
- Aumentar CPU
- Aumentar RAM
- Mejorar almacenamiento
- Optimizar queries

## 📈 Performance

### Optimizaciones Implementadas
1. **Prisma Select** - Solo campos necesarios
2. **Index en BD** - En campos búsquedas frecuentes
3. **Pagination** - Limitar resultados
4. **Caching** - Redis (futuro)
5. **CDN** - Archivos estáticos
6. **Compression** - Gzip middleware

### Métricas Esperadas
- Response time < 200ms
- 95p < 500ms
- Uptime > 99.9%

## 🔗 Integración MinIO

```
POST /files/books/:id/upload
        ▼
FilesController.uploadFile()
        ▼
Validar archivo (PDF, < 50MB)
        ▼
Generar fileKey: books/{id}/{timestamp}
        ▼
S3Client.PutObjectCommand
        ▼
MinIO bucket: biblioteca-files
        ▼
Guardar referencia en BookFile
        ▼
Respuesta con ID de archivo
```

---

**Documentación de Arquitectura**
**Versión:** 1.0.0
**Última actualización:** Junio 2024
