import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { Response } from 'express';

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(private filesService: FilesService) {}

  @Post('books/:bookId/upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'LIBRARIAN')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subir PDF de libro' })
  async uploadFile(
    @Param('bookId') bookId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.filesService.uploadBookFile(bookId, file);
  }

  @Get('books/:bookId')
  @ApiOperation({ summary: 'Listar archivos de un libro' })
  async getFiles(@Param('bookId') bookId: string) {
    return this.filesService.getBookFiles(bookId);
  }

  @Get(':fileId/download')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Descargar archivo PDF' })
  async downloadFile(
    @Param('fileId') fileId: string,
    @Res() res: Response,
  ) {
    const signedUrl = await this.filesService.downloadBookFile(fileId);
    res.redirect(signedUrl);
  }

  @Delete(':fileId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'LIBRARIAN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar archivo' })
  async deleteFile(@Param('fileId') fileId: string) {
    return this.filesService.deleteBookFile(fileId);
  }
}
