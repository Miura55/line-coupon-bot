import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  webhook,
  MessageAPIResponseBase,
  messagingApi,
  ClientConfig,
} from '@line/bot-sdk';

@Injectable()
export class CallbackService {
  private botClient: messagingApi.MessagingApiClient;

  constructor(private readonly configService: ConfigService) {
    const channelAccessToken =
      this.configService.get<string>('LINE_CHANNEL_ACCESS_TOKEN') || '';
    const channelSecret =
      this.configService.get<string>('LINE_CHANNEL_SECRET') || '';
    const clientConfig: ClientConfig = {
      channelAccessToken: channelAccessToken,
      channelSecret: channelSecret,
    };

    this.botClient = new messagingApi.MessagingApiClient(clientConfig);
  }

  private async testEventHandler(
    event: webhook.Event,
  ): Promise<MessageAPIResponseBase | undefined> {
    if (event.type !== 'message') return;
    if (event.message.type !== 'text') return;
    if (!event.replyToken) return;

    await this.botClient.replyMessage({
      replyToken: event.replyToken,
      messages: [
        {
          type: 'text',
          text: event.message.text,
        },
      ],
    });
  }

  handleCallback(callbackRequest: webhook.CallbackRequest): string {
    callbackRequest.events.forEach(async (event: webhook.Event) => {
      await this.testEventHandler(event);
    });
    return 'OK!';
  }
}
