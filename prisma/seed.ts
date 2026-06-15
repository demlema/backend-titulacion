import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de base de datos...');

  // Seed Categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'ficcion' },
      update: {},
      create: {
        name: 'Ficción',
        slug: 'ficcion',
        description: 'Novelas y obras de ficción literaria',
        icon: '📚',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'no-ficcion' },
      update: {},
      create: {
        name: 'No Ficción',
        slug: 'no-ficcion',
        description: 'Ensayos, biografías y obras de no ficción',
        icon: '📖',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'tecnologia' },
      update: {},
      create: {
        name: 'Tecnología',
        slug: 'tecnologia',
        description: 'Libros sobre programación y tecnología',
        icon: '💻',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'infantil' },
      update: {},
      create: {
        name: 'Infantil',
        slug: 'infantil',
        description: 'Libros para niños y adolescentes',
        icon: '🎈',
      },
    }),
  ]);

  console.log(`✅ ${categories.length} categorías creadas`);

  // Seed Authors
  const authors = await Promise.all([
    prisma.author.upsert({
      where: { name: 'Gabriel García Márquez' },
      update: {},
      create: {
        name: 'Gabriel García Márquez',
        biography: 'Novelista, cuentista y periodista colombiano',
        nationality: 'Colombiana',
      },
    }),
    prisma.author.upsert({
      where: { name: 'Jorge Luis Borges' },
      update: {},
      create: {
        name: 'Jorge Luis Borges',
        biography: 'Escritor argentino de poesía, cuento y ensayo',
        nationality: 'Argentina',
      },
    }),
    prisma.author.upsert({
      where: { name: 'Robert C. Martin' },
      update: {},
      create: {
        name: 'Robert C. Martin',
        biography: 'Ingeniero de software estadounidense y autor de Clean Code',
        nationality: 'Estadounidense',
      },
    }),
  ]);

  console.log(`✅ ${authors.length} autores creados`);

  // Seed Admin User
  const hashedPassword = await bcrypt.hash('Admin123!', 10);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@biblioteca.com' },
    update: {},
    create: {
      email: 'admin@biblioteca.com',
      username: 'admin',
      password: hashedPassword,
      firstName: 'Administrador',
      lastName: 'Sistema',
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  console.log(`✅ Usuario admin creado: ${adminUser.email}`);

  // Seed Sample Books
  const book1 = await prisma.book.upsert({
    where: { isbn: '978-0141046662' },
    update: {},
    create: {
      isbn: '978-0141046662',
      title: 'Cien años de soledad',
      description: 'Una novela de ficción que cuenta la historia de la familia Buendía',
      publisher: 'Penguin Classics',
      publicationDate: new Date('1967-06-01'),
      pages: 417,
      language: 'es',
      quantity: 5,
      availableCopies: 5,
      categoryId: categories[0].id,
      authors: {
        create: [
          { authorId: authors[0].id },
        ],
      },
    },
  });

  const book2 = await prisma.book.upsert({
    where: { isbn: '978-0132350884' },
    update: {},
    create: {
      isbn: '978-0132350884',
      title: 'Clean Code',
      description: 'Un manual para escribir código limpio y mantenible',
      publisher: 'Prentice Hall',
      publicationDate: new Date('2008-08-01'),
      pages: 464,
      language: 'en',
      quantity: 3,
      availableCopies: 3,
      categoryId: categories[2].id,
      authors: {
        create: [
          { authorId: authors[2].id },
        ],
      },
    },
  });

  console.log(`✅ Libros de ejemplo creados: ${book1.title}, ${book2.title}`);

  console.log('🎉 Seed completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
