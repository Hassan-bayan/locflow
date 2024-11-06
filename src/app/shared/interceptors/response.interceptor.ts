import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    const method = request.method;

    let message = '';
    switch (method) {
      case 'POST':
        message = 'Added successfully';
        break;
      case 'DELETE':
        message = 'Deleted successfully';
        break;
      case 'PUT':
        message = 'Updated successfully';
        break;
      default:
        message = 'Success';
        break;
    }
    return next.handle().pipe(
      map((data) => ({
        success: true,
        message,
        data,
      })),
    );
  }
}
