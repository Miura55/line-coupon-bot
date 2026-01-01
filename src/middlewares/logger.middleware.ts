import { Request, Response, NextFunction } from 'express';
import { Logger } from '@nestjs/common';

export function logger(req: Request, res: Response, next: NextFunction) {
  const logger = new Logger('APP');
  logger.log(`Method: ${req.method}, URL: ${req.url}`);
  logger.log(`Headers: ${JSON.stringify(req.headers)}`);
  next();
}
