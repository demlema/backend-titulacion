# Guía de API REST Endpoints

## Base URL
```
http://localhost:3000/api/v1
```

## Autenticación
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 🔐 Autenticación (Auth)

### Registro
```http
POST /auth/register
Content-Type: application/json

{
  "email": "usuario@example.com",
  "username": "usuario",
  "password": "Password123!",
  "firstName": "Juan",
  "lastName": "Pérez"
}

Response: 201 Created
{
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "username": "usuario",
    "firstName": "Juan",
    "lastName": "Pérez",
    "role": "USER"
  },
  "token": "eyJhbGc..."
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "Password123!"
}

Response: 200 OK
{
  "message": "Autenticación exitosa",
  "user": {
    "id": "uuid",
    "email": "usuario@example.com",
    "role": "USER"
  },
  "token": "eyJhbGc..."
}
```

### Forgot Password
```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "usuario@example.com"
}

Response: 200 OK
{
  "message": "Si el email existe, recibirás instrucciones de recuperación"
}
```

### Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "newPassword": "NewPassword123!"
}

Response: 200 OK
{
  "message": "Contraseña actualizada exitosamente"
}
```

---

## 👥 Usuarios (Users)

### Crear Usuario (Admin/Librarian)
```http
POST /users
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "email": "nuevo@example.com",
  "username": "nuevo_usuario",
  "password": "Password123!",
  "firstName": "Carlos",
  "lastName": "López"
}

Response: 201 Created
```

### Listar Usuarios (Admin/Librarian)
```http
GET /users?page=1&limit=10
Authorization: Bearer TOKEN

Response: 200 OK
{
  "statusCode": 200,
  "data": [
    {
      "id": "uuid",
      "email": "usuario@example.com",
      "username": "usuario",
      "firstName": "Juan",
      "lastName": "Pérez",
      "role": "USER",
      "active": true,
      "createdAt": "2024-06-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

### Perfil Actual
```http
GET /users/profile
Authorization: Bearer TOKEN

Response: 200 OK
{
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "email": "usuario@example.com",
    "username": "usuario",
    "firstName": "Juan",
    "lastName": "Pérez",
    "role": "USER",
    "phone": "+34123456789",
    "address": "Calle Principal 123",
    "city": "Madrid",
    "country": "España",
    "profileImage": "https://...",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-06-15T10:30:00Z"
  }
}
```

### Actualizar Usuario
```http
PUT /users/uuid
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "firstName": "Juan Carlos",
  "phone": "+34987654321",
  "city": "Barcelona"
}

Response: 200 OK
```

### Cambiar Contraseña
```http
POST /users/change-password
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}

Response: 200 OK
{
  "message": "Contraseña actualizada exitosamente"
}
```

### Cambiar Estado (Admin)
```http
POST /users/uuid/toggle-status
Authorization: Bearer TOKEN

Response: 200 OK
{
  "id": "uuid",
  "email": "usuario@example.com",
  "active": false
}
```

### Eliminar Usuario (Admin)
```http
DELETE /users/uuid
Authorization: Bearer TOKEN

Response: 204 No Content
```

---

## 📚 Libros (Books)

### Crear Libro (Admin/Librarian)
```http
POST /books
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Clean Code",
  "isbn": "978-0132350884",
  "description": "Un manual de código limpio",
  "publisher": "Prentice Hall",
  "publicationDate": "2008-08-01",
  "pages": 464,
  "language": "es",
  "quantity": 5,
  "categoryId": "category-uuid",
  "authorIds": ["author-uuid-1", "author-uuid-2"],
  "cover": "https://..."
}

Response: 201 Created
```

### Listar Libros
```http
GET /books?page=1&limit=10&categoryId=category-uuid
Authorization: Not required

Response: 200 OK
{
  "statusCode": 200,
  "data": [
    {
      "id": "uuid",
      "isbn": "978-0132350884",
      "title": "Clean Code",
      "description": "...",
      "publisher": "Prentice Hall",
      "pages": 464,
      "language": "es",
      "status": "AVAILABLE",
      "quantity": 5,
      "availableCopies": 5,
      "cover": "https://...",
      "category": {
        "id": "uuid",
        "name": "Tecnología",
        "slug": "tecnologia"
      },
      "authors": [
        {
          "id": "uuid",
          "name": "Robert C. Martin"
        }
      ],
      "ratings": [
        {
          "rating": 5,
          "comment": "Excelente libro"
        }
      ]
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "pages": 15
  }
}
```

### Buscar Libros
```http
GET /books/search?q=clean&page=1&limit=10

Response: 200 OK
{
  "statusCode": 200,
  "data": [...],
  "pagination": {...}
}
```

### Obtener Libro
```http
GET /books/uuid

Response: 200 OK
{
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "title": "Clean Code",
    ...
    "files": [
      {
        "id": "uuid",
        "fileName": "clean-code.pdf",
        "fileSize": "45678900",
        "mimeType": "application/pdf",
        "uploadedAt": "2024-06-15T10:30:00Z"
      }
    ]
  }
}
```

### Actualizar Libro (Admin/Librarian)
```http
PUT /books/uuid
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Clean Code - Updated",
  "quantity": 10
}

Response: 200 OK
```

### Eliminar Libro (Admin)
```http
DELETE /books/uuid
Authorization: Bearer TOKEN

Response: 204 No Content
```

---

## 📖 Préstamos (Loans)

### Crear Préstamo
```http
POST /books/loans
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "bookId": "book-uuid",
  "borrowType": "PHYSICAL"  // o "DIGITAL"
}

Response: 201 Created
{
  "statusCode": 201,
  "data": {
    "id": "loan-uuid",
    "userId": "user-uuid",
    "bookId": "book-uuid",
    "borrowType": "PHYSICAL",
    "status": "ACTIVE",
    "borrowDate": "2024-06-15T10:30:00Z",
    "dueDate": "2024-06-29T10:30:00Z",
    "renewalCount": 0
  }
}
```

### Devolver Libro
```http
POST /books/loans/loan-uuid/return
Authorization: Bearer TOKEN

Response: 200 OK
{
  "statusCode": 200,
  "data": {
    "id": "loan-uuid",
    "status": "RETURNED",
    "returnDate": "2024-06-20T15:45:00Z"
  }
}
```

---

## ⭐ Calificaciones (Ratings)

### Calificar Libro
```http
POST /books/book-uuid/ratings
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "rating": 5,
  "comment": "Excelente libro, muy recomendado"
}

Response: 201 Created
{
  "statusCode": 201,
  "data": {
    "id": "rating-uuid",
    "userId": "user-uuid",
    "bookId": "book-uuid",
    "rating": 5,
    "comment": "Excelente libro",
    "createdAt": "2024-06-15T10:30:00Z"
  }
}
```

---

## 🔖 Reservas (Reservations)

### Crear Reserva
```http
POST /books/book-uuid/reservations
Authorization: Bearer TOKEN

Response: 201 Created
{
  "statusCode": 201,
  "data": {
    "id": "reservation-uuid",
    "userId": "user-uuid",
    "bookId": "book-uuid",
    "reservedAt": "2024-06-15T10:30:00Z",
    "expiresAt": "2024-06-22T10:30:00Z",
    "active": true
  }
}
```

### Cancelar Reserva
```http
DELETE /books/reservations/reservation-uuid
Authorization: Bearer TOKEN

Response: 204 No Content
```

---

## 📁 Archivos (Files)

### Subir PDF (Admin/Librarian)
```http
POST /files/books/book-uuid/upload
Authorization: Bearer TOKEN
Content-Type: multipart/form-data

file: <binary pdf>

Response: 201 Created
{
  "statusCode": 201,
  "data": {
    "message": "Archivo subido exitosamente",
    "file": {
      "id": "file-uuid",
      "fileName": "clean-code.pdf",
      "fileSize": "45678900",
      "uploadedAt": "2024-06-15T10:30:00Z"
    }
  }
}
```

### Listar Archivos
```http
GET /files/books/book-uuid
Authorization: Not required

Response: 200 OK
{
  "statusCode": 200,
  "data": [
    {
      "id": "file-uuid",
      "fileName": "clean-code.pdf",
      "fileSize": "45678900",
      "mimeType": "application/pdf",
      "uploadedAt": "2024-06-15T10:30:00Z"
    }
  ],
  "total": 1
}
```

### Descargar Archivo
```http
GET /files/file-uuid/download

Response: 302 Found
Location: https://minio.../signed-url...
```

### Eliminar Archivo (Admin/Librarian)
```http
DELETE /files/file-uuid
Authorization: Bearer TOKEN

Response: 204 No Content
```

---

## 📂 Categorías (Categories)

### Crear Categoría (Admin/Librarian)
```http
POST /categories
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Ciencia Ficción",
  "description": "Novelas de ciencia ficción",
  "icon": "🚀"
}

Response: 201 Created
```

### Listar Categorías
```http
GET /categories

Response: 200 OK
{
  "statusCode": 200,
  "data": [
    {
      "id": "uuid",
      "name": "Ciencia Ficción",
      "slug": "ciencia-ficcion",
      "description": "...",
      "icon": "🚀",
      "active": true
    }
  ]
}
```

---

## ✍️ Autores (Authors)

### Crear Autor (Admin/Librarian)
```http
POST /authors
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Isaac Asimov",
  "biography": "Escritor y científico soviético...",
  "nationality": "Soviética",
  "website": "https://...",
  "image": "https://..."
}

Response: 201 Created
```

### Listar Autores
```http
GET /authors

Response: 200 OK
{
  "statusCode": 200,
  "data": [
    {
      "id": "uuid",
      "name": "Isaac Asimov",
      "biography": "...",
      "nationality": "Soviética",
      "active": true
    }
  ]
}
```

---

## ❌ Códigos de Error

| Código | Descripción |
|--------|------------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## 📝 Ejemplo de Cliente HTTP

```javascript
// Obtener token
const loginResponse = await fetch('http://localhost:3000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'Password123!'
  })
});

const { token } = await loginResponse.json();

// Usar token
const booksResponse = await fetch('http://localhost:3000/api/v1/books', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const { data } = await booksResponse.json();
```

---

**Versión API:** 1.0.0
**Última actualización:** Junio 2024
