import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PrismaService } from '@modules/prisma/prisma.service';

@Injectable()
export class FilesService {
  private s3Client: S3Client;
  private bucket: string;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const minioConfig = {
      endpoint: this.configService.get('MINIO_ENDPOINT'),
      credentials: {
        accessKeyId: this.configService.get('MINIO_ACCESS_KEY'),
        secretAccessKey: this.configService.get('MINIO_SECRET_KEY'),
      },
      region: 'us-east-1',
      forcePathStyle: true,
    };

    this.s3Client = new S3Client(minioConfig as any);
    this.bucket = this.configService.get('MINIO_BUCKET', 'biblioteca-files');
  }

  async uploadBookFile(
    bookId: string,
    file: Express.Multer.File,
  ): Promise<any> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validar que sea PDF
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Solo se permiten archivos PDF');
    }

    // Validar tamaño máximo (50MB)
    const MAX_SIZE = 50 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      throw new BadRequestException('El archivo no puede exceder 50MB');
    }

    // Verificar que el libro existe
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Libro no encontrado');
    }

    // Generar nombre único para el archivo
    const fileKey = `books/${bookId}/${Date.now()}-${file.originalname}`;

    try {
      // Subir a MinIO
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: fileKey,
          Body: file.buffer,
          ContentType: file.mimetype,
          Metadata: {
            'original-name': file.originalname,
            'book-id': bookId,
          },
        }),
      );

      // Guardar referencia en base de datos
      const bookFile = await this.prisma.bookFile.create({
        data: {
          bookId,
          fileName: file.originalname,
          fileSize: BigInt(file.size),
          mimeType: file.mimetype,
          fileKey,
          uploadedBy: 'system', // En producción, usar userId del usuario autenticado
        },
      });

      return {
        message: 'Archivo subido exitosamente',
        file: {
          id: bookFile.id,
          fileName: bookFile.fileName,
          fileSize: bookFile.fileSize.toString(),
          uploadedAt: bookFile.uploadedAt,
        },
      };
    } catch (error) {
      throw new BadRequestException('Error al subir el archivo: ' + error.message);
    }
  }

  async downloadBookFile(fileId: string): Promise<string> {
    const bookFile = await this.prisma.bookFile.findUnique({
      where: { id: fileId },
    });

    if (!bookFile) {
      throw new NotFoundException('Archivo no encontrado');
    }

    try {
      // Generar URL firmada (válida por 24 horas)
      const signedUrl = await getSignedUrl(
        this.s3Client,
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: bookFile.fileKey,
        }),
        { expiresIn: 24 * 60 * 60 },
      );

      return signedUrl;
    } catch (error) {
      throw new BadRequestException('Error al generar URL de descarga: ' + error.message);
    }
  }

  async deleteBookFile(fileId: string): Promise<any> {
    const bookFile = await this.prisma.bookFile.findUnique({
      where: { id: fileId },
    });

    if (!bookFile) {
      throw new NotFoundException('Archivo no encontrado');
    }

    try {
      // Eliminar de MinIO
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: bookFile.fileKey,
        }),
      );

      // Eliminar referencia de base de datos
      await this.prisma.bookFile.delete({
        where: { id: fileId },
      });

      return { message: 'Archivo eliminado exitosamente' };
    } catch (error) {
      throw new BadRequestException('Error al eliminar el archivo: ' + error.message);
    }
  }

  async getBookFiles(bookId: string): Promise<any> {
    const files = await this.prisma.bookFile.findMany({
      where: { bookId },
      orderBy: { uploadedAt: 'desc' },
    });

    return {
      data: files,
      total: files.length,
    };
  }
}
