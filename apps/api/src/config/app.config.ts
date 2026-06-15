import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppConfig {
  constructor(private configService: ConfigService) {}

  get database() {
    return {
      host: this.configService.get('DB_HOST'),
      port: this.configService.get('DB_PORT'),
      username: this.configService.get('DB_USER'),
      password: this.configService.get('DB_PASSWORD'),
      database: this.configService.get('DB_NAME'),
    };
  }

  get jwt() {
    return {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: this.configService.get('JWT_EXPIRATION', '24h'),
    };
  }

  get minio() {
    return {
      endpoint: this.configService.get('MINIO_ENDPOINT'),
      accessKey: this.configService.get('MINIO_ACCESS_KEY'),
      secretKey: this.configService.get('MINIO_SECRET_KEY'),
      bucket: this.configService.get('MINIO_BUCKET', 'biblioteca-files'),
      useSSL: this.configService.get('MINIO_USE_SSL', false),
    };
  }

  get smtp() {
    return {
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      user: this.configService.get('SMTP_USER'),
      password: this.configService.get('SMTP_PASSWORD'),
      from: this.configService.get('SMTP_FROM'),
    };
  }

  get api() {
    return {
      port: this.configService.get('API_PORT', 3000),
      env: this.configService.get('NODE_ENV', 'development'),
    };
  }

  get rateLimit() {
    return {
      windowMs: this.configService.get('RATE_LIMIT_WINDOW_MS', 900000),
      maxRequests: this.configService.get('RATE_LIMIT_MAX_REQUESTS', 100),
    };
  }
}
