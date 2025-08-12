import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { UniqueConstraintError } from 'sequelize';
import { AxiosError } from 'axios';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorsMsg: string | string[] = exception?.message || 'Internal server error';

    // Handle NestJS HttpException
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        errorsMsg = res;
      } else if (typeof res === 'object' && res !== null) {
        errorsMsg = (res as any).message ?? JSON.stringify(res);
      }
    }

    // Handle Sequelize unique constraint
    else if (exception instanceof UniqueConstraintError) {
      status = HttpStatus.BAD_REQUEST;
      errorsMsg = exception.errors?.[0]?.message || 'Unique constraint error';
    }

    // Handle Axios error
    else if (exception instanceof AxiosError) {
      status = exception.response?.status ?? HttpStatus.INTERNAL_SERVER_ERROR;
      errorsMsg =
        exception.response?.data?.message ||
        exception.message ||
        'External service error';
    }

    // Log for developers (server only, not sent to client)
    console.error('🔥 Exception caught:', exception);

    // Send clean response
    response.status(status).json({
      success: false,
      message: errorsMsg,
    });
  }
}
