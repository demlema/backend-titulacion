import {
  IsString,
  IsOptional,
  IsNumber,
  IsISBN,
  IsDateString,
  MinLength,
  IsUUID,
  IsArray,
  IsInt,
  Min,
  Max,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsISBN()
  isbn?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  publisher?: string;

  @IsOptional()
  @IsDateString()
  publicationDate?: string;

  @IsOptional()
  @IsNumber()
  pages?: number;

  @IsOptional()
  @IsString()
  language?: string;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsUUID()
  categoryId: string;

  @IsOptional()
  @IsArray()
  authorIds?: string[];

  @IsOptional()
  @IsString()
  cover?: string;
}

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsISBN()
  isbn?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  publisher?: string;

  @IsOptional()
  @IsDateString()
  publicationDate?: string;

  @IsOptional()
  @IsNumber()
  pages?: number;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsArray()
  authorIds?: string[];

  @IsOptional()
  @IsString()
  cover?: string;
}

export class CreateLoanDto {
  @IsUUID()
  bookId: string;

  @IsOptional()
  @IsString()
  borrowType?: 'PHYSICAL' | 'DIGITAL';
}

export class CreateRatingDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class CreateReservationDto {
  @IsUUID()
  bookId: string;
}
