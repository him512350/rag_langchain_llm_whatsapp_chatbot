import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { PricesService } from '../prices/prices.service';
import { AiService } from '../ai/ai.service';
import { ConfigService } from '@nestjs/config';
import type { WhatsAppWebhookPayload } from './interfaces/whatsapp-payload.interface';

@Controller('whatsapp')
export class WhatsappController {
  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly pricesService: PricesService,
    private readonly aiService: AiService,
    private configService: ConfigService,
  ) {}

  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const MY_VERIFY_TOKEN = this.configService.get<string>(
      'WHATSAPP_VERIFY_TOKEN',
    );

    if (mode === 'subscribe' && token === MY_VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      return challenge;
    }
    return 'Verification failed';
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  handleIncoming(@Body() body: WhatsAppWebhookPayload) {
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const message = changes?.value?.messages?.[0];

    if (message && message.type === 'text') {
      const userPhone = message.from;
      const userQuery = message.text.body;

      console.log(`Incoming request from ${userPhone}: "${userQuery}"`);

      this.processAiResponse(userPhone, userQuery);
    }

    return { status: 'success' };
  }

  private async processAiResponse(userPhone: string, userQuery: string) {
    try {

      const searchResults = await this.pricesService.searchPrices(userQuery);

      const priceContext =
        searchResults.length > 0
          ? JSON.stringify(searchResults)
          : 'No price data found for this item in the database.';

      const aiResponse = await this.aiService.generateResponse(
        priceContext,
        userQuery,
      );

      console.log(`ChatGPT's Response: ${aiResponse}`);

      await this.whatsappService.sendMessage(userPhone, aiResponse);
    } catch (error) {
      console.error('Error in Background WhatsApp-AI pipeline:', error);

      const fallbackMsg =
        'Sorry, PriceGor is experiencing a temporary technical issue. Please try again later.';
      await this.whatsappService.sendMessage(userPhone, fallbackMsg);
    }
  }
}
