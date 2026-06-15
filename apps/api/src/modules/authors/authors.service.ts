import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@modules/prisma/prisma.service';
import { CreateAuthorDto, UpdateAuthorDto } from '../categories/dtos/category.dto';

@Injectable()
export class AuthorsService {
  constructor(private prisma: PrismaService) {}

  async create(createAuthorDto: CreateAuthorDto) {
    const { name } = createAuthorDto;

    const existingAuthor = await this.prisma.author.findFirst({
      where: { name },
    });

    if (existingAuthor) {
      throw new BadRequestException('El autor ya existe');
    }

    const author = await this.prisma.author.create({
      data: createAuthorDto,
    });

    return author;
  }

  async findAll() {
    return this.prisma.author.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const author = await this.prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          include: {
            book: {
              where: { active: true },
            },
          },
        },
      },
    });

    if (!author) {
      throw new NotFoundException('Autor no encontrado');
    }

    return author;
  }

  async update(id: string, updateAuthorDto: UpdateAuthorDto) {
    const author = await this.prisma.author.findUnique({
      where: { id },
    });

    if (!author) {
      throw new NotFoundException('Autor no encontrado');
    }

    const updatedAuthor = await this.prisma.author.update({
      where: { id },
      data: updateAuthorDto,
    });

    return updatedAuthor;
  }

  async delete(id: string) {
    const author = await this.prisma.author.findUnique({
      where: { id },
    });

    if (!author) {
      throw new NotFoundException('Autor no encontrado');
    }

    await this.prisma.author.delete({
      where: { id },
    });

    return { message: 'Autor eliminado exitosamente' };
  }
}
