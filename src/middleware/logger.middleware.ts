//middle wares được kết nối với controller từ user.module.ts để log ra các request đến server và thời gian xử lý của chúng.

import { Injectable, NestMiddleware } from '@nestjs/common';

import { Request, Response, NextFunction } from 'express'; 

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();

    res.on('finish', () => {
      const end = Date.now();

      console.log(`${req.method} ${req.originalUrl} - ${end - start}ms`);
    });

    next();
  }
}
