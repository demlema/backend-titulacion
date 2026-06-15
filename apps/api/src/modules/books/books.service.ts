import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@modules/prisma/prisma.service';
import { CreateBookDto, UpdateBookDto, CreateLoanDto, CreateRatingDto, CreateReservationDto } from './dtos/book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async create(createBookDto: CreateBookDto) {
    const { authorIds, categoryId, ...data } = createBookDto;

    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    const book = await this.prisma.book.create({
      data: {
        ...data,
        categoryId,
        availableCopies: data.quantity,
        authors: {
          create: authorIds?.map(authorId => ({
            authorId,
          })) || [],
        },
      },
      include: {
        category: true,
        authors: {
          include: { author: true },
        },
      },
    });

    return book;
  }

  async findAll(page = 1, limit = 10, categoryId?: string) {
    const skip = (page - 1) * limit;
    const where = categoryId ? { categoryId } : {};

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where: { ...where, active: true },
        skip,
        take: limit,
        include: {
          category: true,
          authors: {
            include: { author: true },
          },
          ratings: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.book.count({ where: { ...where, active: true } }),
    ]);

    return {
      data: books,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
        authors: {
          include: { author: true },
        },
        ratings: {
          include: { user: { select: { id: true, username: true } } },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        files: true,
      },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    return book;
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    const book = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    const { authorIds, ...data } = updateBookDto;

    const updatedBook = await this.prisma.book.update({
      where: { id },
      data: {
        ...data,
        authors: authorIds
          ? {
              deleteMany: {},
              create: authorIds.map(authorId => ({
                authorId,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        authors: {
          include: { author: true },
        },
      },
    });

    return updatedBook;
  }

  async delete(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    await this.prisma.book.delete({
      where: { id },
    });

    return { message: 'Libro eliminado exitosamente' };
  }

  async search(query: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where: {
          AND: [
            { active: true },
            {
              OR: [
                { title: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
                { isbn: { contains: query, mode: 'insensitive' } },
              ],
            },
          ],
        },
        skip,
        take: limit,
        include: {
          category: true,
          authors: {
            include: { author: true },
          },
        },
      }),
      this.prisma.book.count({
        where: {
          AND: [
            { active: true },
            {
              OR: [
                { title: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
                { isbn: { contains: query, mode: 'insensitive' } },
              ],
            },
          ],
        },
      }),
    ]);

    return {
      data: books,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Préstamos
  async createLoan(userId: string, createLoanDto: CreateLoanDto) {
    const { bookId, borrowType = 'PHYSICAL' } = createLoanDto;

    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    if (book.availableCopies <= 0) {
      throw new BadRequestException('No hay copias disponibles de este libro');
    }

    // Verificar si el usuario ya tiene un préstamo activo de este libro
    const existingLoan = await this.prisma.loan.findFirst({
      where: {
        userId,
        bookId,
        status: 'ACTIVE',
      },
    });

    if (existingLoan) {
      throw new BadRequestException('Ya tienes un préstamo activo de este libro');
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 semanas

    const loan = await this.prisma.loan.create({
      data: {
        userId,
        bookId,
        borrowType,
        dueDate,
      },
      include: { book: true, user: true },
    });

    // Actualizar copias disponibles
    await this.prisma.book.update({
      where: { id: bookId },
      data: { availableCopies: { decrement: 1 } },
    });

    return loan;
  }

  async returnLoan(loanId: string) {
    const loan = await this.prisma.loan.findUnique({
      where: { id: loanId },
      include: { book: true },
    });

    if (!loan) {
      throw new NotFoundException('Préstamo no encontrado');
    }

    if (loan.status !== 'ACTIVE') {
      throw new BadRequestException('Este préstamo no está activo');
    }

    const updatedLoan = await this.prisma.loan.update({
      where: { id: loanId },
      data: {
        status: 'RETURNED',
        returnDate: new Date(),
      },
      include: { book: true, user: true },
    });

    // Actualizar copias disponibles
    await this.prisma.book.update({
      where: { id: loan.bookId },
      data: { availableCopies: { increment: 1 } },
    });

    return updatedLoan;
  }

  // Calificaciones
  async createRating(userId: string, bookId: string, createRatingDto: CreateRatingDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    const existingRating = await this.prisma.rating.findFirst({
      where: { userId, bookId },
    });

    if (existingRating) {
      throw new BadRequestException('Ya has calificado este libro');
    }

    const rating = await this.prisma.rating.create({
      data: {
        userId,
        bookId,
        ...createRatingDto,
      },
      include: { user: true, book: true },
    });

    return rating;
  }

  // Reservas
  async createReservation(userId: string, createReservationDto: CreateReservationDto) {
    const { bookId } = createReservationDto;

    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    const existingReservation = await this.prisma.reservation.findFirst({
      where: { userId, bookId, active: true },
    });

    if (existingReservation) {
      throw new BadRequestException('Ya tienes una reserva activa de este libro');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 días

    const reservation = await this.prisma.reservation.create({
      data: {
        userId,
        bookId,
        expiresAt,
      },
      include: { book: true, user: true },
    });

    return reservation;
  }

  async cancelReservation(reservationId: string) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id: reservationId },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    const updated = await this.prisma.reservation.update({
      where: { id: reservationId },
      data: { active: false },
      include: { book: true, user: true },
    });

    return updated;
  }
}
