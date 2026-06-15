import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

interface ResponseData {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  data?: any;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResponseInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const { method, url } = request;

    const startTime = Date.now();

    return next.handle().pipe(
      tap((data) => {
        const responseTime = Date.now() - startTime;
        const statusCode = response.statusCode;

        const responseData: ResponseData = {
          statusCode,
          timestamp: new Date().toISOString(),
          path: url,
          method,
          data,
        };

        this.logger.log(
          `${method} ${url} - Status: ${statusCode} - Time: ${responseTime}ms`,
        );

        response.json(responseData);
      }),
    );
  }
}
