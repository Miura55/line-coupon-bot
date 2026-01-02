import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { webhook, messagingApi, ClientConfig } from '@line/bot-sdk';

@Injectable()
export class CallbackService {
  private botClient: messagingApi.MessagingApiClient;
  private readonly couponIds = {
    'first-prise': '01KDYPTPFEYAGTDNJ48DXS549D',
    'second-prise': '01KDYPYE37BA4C4C73E9NCTB5J',
    'third-prise': '01KDYPZW6Y7E66DFTPWZ5YKW5K',
  };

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

  private getCouponId(): string {
    /**
     * 抽選でクーポンコードを返すロジック
     */
    // 等級ごとに重み付け
    const probabilities = [0.2, 0.3, 0.5]; // 20%, 30%, 50%
    const rand = Math.random();
    let cumulativeProbability = 0;

    for (let i = 0; i < probabilities.length; i++) {
      cumulativeProbability += probabilities[i];
      if (rand < cumulativeProbability) {
        switch (i) {
          case 0:
            return this.couponIds['first-prise'];
          case 1:
            return this.couponIds['second-prise'];
          case 2:
            return this.couponIds['third-prise'];
        }
      }
    }

    // 万が一当選しなかった場合、3等賞を返す
    return this.couponIds['third-prise'];
  }

  private async textEventHandler(
    event: webhook.Event,
  ): Promise<messagingApi.ReplyMessageResponse | undefined> {
    /**
     * テキストメッセージイベントのハンドラー
     */
    if (event.type !== 'message') return;
    if (event.message.type !== 'text') return;
    if (!event.replyToken) return;

    if (event.message.text === '福引き') {
      const couponId = this.getCouponId();
      return await this.botClient.replyMessage({
        replyToken: event.replyToken,
        messages: [
          {
            type: 'text',
            text: 'クーポンを獲得しました🎉',
          },
          {
            type: 'coupon',
            couponId: couponId,
          },
        ],
      });
    }

    return await this.botClient.replyMessage({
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
      try {
        await this.textEventHandler(event);
      } catch (error) {
        Logger.error('Error handling event:', error);
      }
    });
    return 'OK!';
  }
}
