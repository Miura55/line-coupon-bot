import { Controller, Post, Req } from '@nestjs/common';
import { CallbackService } from './callback.service';
import { webhook } from '@line/bot-sdk';
import type { Request } from 'express';

@Controller('callback')
export class CallbackController {
  constructor(private readonly callbackService: CallbackService) {}

  @Post()
  handleCallback(@Req() req: Request): string {
    const callbackRequest: webhook.CallbackRequest = req.body;
    return this.callbackService.handleCallback(callbackRequest);
  }
}
