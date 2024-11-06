import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { UniqueConstraintError } from 'sequelize';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    // console.log(exception);
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    let status: number = 500;
    let errorsMsg: string = exception?.message;
    if (exception instanceof HttpException) {
      status = exception?.getStatus() ?? 500;

      errorsMsg = exception['response']
        ? exception['response']?.message
        : exception?.message;
    }

    if (exception instanceof UniqueConstraintError) {
      status = 400;
      errorsMsg = exception.errors[0].message;
    }

    response.status(status).json({
      success: false,
      message: errorsMsg || 'Internal server error',
    });
  }
}
