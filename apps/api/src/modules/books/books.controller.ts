import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BooksService } from './books.service';
import {
  CreateBookDto,
  UpdateBookDto,
  CreateLoanDto,
  CreateRatingDto,
  CreateReservationDto,
} from './dtos/book.dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';

@ApiTags('books')
@Controller('books')
export class BooksController {
  constructor(private booksService: BooksService) {}

  // Books CRUD
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'LIBRARIAN')
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear nuevo libro' })
  async create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los libros' })
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('categoryId') categoryId?: string,
  ) {
    return this.booksService.findAll(parseInt(page), parseInt(limit), categoryId);
  }

  @Get('search')
  @ApiOperation({ summary: 'Buscar libros' })
  async search(
    @Query('q') query: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    if (!query) {
      return { data: [], pagination: { total: 0, page: 1, limit: 10, pages: 0 } };
    }
    return this.booksService.search(query, parseInt(page), parseInt(limit));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener libro por ID' })
  async findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'LIBRARIAN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar libro' })
  async update(@Param('id') id: string, @Body() updateBookDto: UpdateBookDto) {
    return this.booksService.update(id, updateBookDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar libro' })
  async delete(@Param('id') id: string) {
    return this.booksService.delete(id);
  }

  // Loans
  @Post('loans')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear préstamo' })
  async createLoan(
    @Body() createLoanDto: CreateLoanDto,
    @CurrentUser() user: any,
  ) {
    return this.booksService.createLoan(user.sub, createLoanDto);
  }

  @Post('loans/:loanId/return')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Devolver libro' })
  async returnLoan(@Param('loanId') loanId: string) {
    return this.booksService.returnLoan(loanId);
  }

  // Ratings
  @Post(':id/ratings')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Calificar libro' })
  async createRating(
    @Param('id') bookId: string,
    @Body() createRatingDto: CreateRatingDto,
    @CurrentUser() user: any,
  ) {
    return this.booksService.createRating(user.sub, bookId, createRatingDto);
  }

  // Reservations
  @Post(':id/reservations')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear reserva' })
  async createReservation(
    @Param('id') bookId: string,
    @CurrentUser() user: any,
  ) {
    return this.booksService.createReservation(user.sub, {
      bookId,
    });
  }

  @Delete('reservations/:reservationId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancelar reserva' })
  async cancelReservation(@Param('reservationId') reservationId: string) {
    return this.booksService.cancelReservation(reservationId);
  }
}
