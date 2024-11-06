import { NextFunction, Request, Response } from 'express';

import { Injectable, Logger, NestMiddleware } from '@nestjs/common';

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  private logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const { ip, method, originalUrl } = request;
    // const userAgent = request.get('user-agent') || '';

    response.on('finish', () => {
      // const { statusCode } = response;
      // const contentLength = response.get('content-length');
      // ${statusCode} ${contentLength} - ${userAgent} ${ip}

      this.logger.log(`${method} ${originalUrl}`);
    });

    next();
  }
}
