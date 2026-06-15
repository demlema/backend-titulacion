// Biblioteca System - Frontend Angular
// 📚 Angular 17 con Material Design

Este es el frontend del sistema de gestión de biblioteca.

## Estructura Prevista

```
apps/web/src/
├── app/
│   ├── core/                    # Servicios y guards
│   │   ├── guards/              # Route guards
│   │   ├── interceptors/        # HTTP interceptors
│   │   ├── services/            # API services
│   │   │   ├── auth.service.ts
│   │   │   ├── books.service.ts
│   │   │   ├── users.service.ts
│   │   │   ├── files.service.ts
│   │   │   └── api.service.ts
│   │   └── auth/
│   │
│   ├── shared/                  # Componentes reutilizables
│   │   ├── components/
│   │   ├── directives/
│   │   ├── pipes/
│   │   └── shared.module.ts
│   │
│   ├── features/                # Módulos de características
│   │   ├── auth/                # Login, registro, recuperación
│   │   ├── dashboard/           # Panel principal
│   │   ├── books/               # CRUD libros
│   │   ├── users/               # Gestión usuarios (admin)
│   │   ├── categories/          # Categorías
│   │   ├── authors/             # Autores
│   │   └── profile/             # Perfil de usuario
│   │
│   ├── app.component.ts
│   ├── app.routes.ts
│   └── app.config.ts
│
├── assets/
├── styles/
└── main.ts
```

## Componentes Principales

### 1. Auth Module
- Login
- Registro
- Recuperación de contraseña
- Verificación de email

### 2. Books Module
- Lista de libros
- Detalle del libro
- Búsqueda y filtrado
- Calificaciones
- Préstamos
- Reservas

### 3. Users Module (Admin)
- Listar usuarios
- Crear usuario
- Editar usuario
- Cambiar estado

### 4. Dashboard
- Estadísticas
- Libros recientes
- Mis préstamos
- Mis reservas

## Servicios API

```typescript
// AuthService
login(email, password)
register(data)
forgotPassword(email)
resetPassword(token, password)
logout()

// BooksService
getBooks(page, limit)
searchBooks(query)
getBook(id)
createBook(data)
updateBook(id, data)
deleteBook(id)
rateBook(id, rating)
reserveBook(id)
borrowBook(id)

// UsersService
getProfile()
updateProfile(data)
changePassword(data)

// FilesService
uploadFile(bookId, file)
downloadFile(fileId)
deleteFile(fileId)
```

## Material Components

- Mat-Button
- Mat-Table
- Mat-Form-Field
- Mat-Dialog
- Mat-Snackbar
- Mat-Sidenav
- Mat-Toolbar

## Estado (RxJS)

```typescript
// BehaviorSubjects
currentUser$ = new BehaviorSubject<User | null>(null);
books$ = new BehaviorSubject<Book[]>([]);
loading$ = new BehaviorSubject<boolean>(false);
```

## Rutas

```
/login                  - Autenticación
/register               - Registro
/forgot-password        - Recuperación
/dashboard              - Panel principal
/books                  - Lista de libros
/books/:id              - Detalle libro
/books/search?q=        - Búsqueda
/my-loans               - Mis préstamos
/my-reservations        - Mis reservas
/profile                - Perfil
/admin/users            - Gestión usuarios (admin)
/admin/books            - Gestión libros (admin)
/admin/categories       - Gestión categorías (admin)
/admin/authors          - Gestión autores (admin)
```

## Guías de Desarrollo

1. Crear componentes con: `ng generate component features/books/book-list`
2. Crear servicios con: `ng generate service core/services/books`
3. Crear guards con: `ng generate guard core/guards/auth`

## Configuración Recomendada

```typescript
// environment.ts
export const environment = {
  apiUrl: 'http://localhost:3000/api/v1',
  production: false,
};

// environment.prod.ts
export const environment = {
  apiUrl: 'https://api.tudominio.com/api/v1',
  production: true,
};
```

---

**Status:** Preparado para desarrollo
**Framework:** Angular 17 + Material Design
**TypeScript:** ^5.2.2
