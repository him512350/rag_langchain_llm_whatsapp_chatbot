import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);

  constructor(private configService: ConfigService) {}

  async sendMessage(to: string, text: string) {
    // 1. Retrieve all credentials from environment variables
    const accessToken = this.configService.get<string>('WHATSAPP_TOKEN');
    const phoneId = this.configService.get<string>('WHATSAPP_PHONE_ID');
    const version = 'v22.0';

    const url = `https://graph.facebook.com/${version}/${phoneId}/messages`;

    try {
      const response = await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: to,
          type: 'text',
          text: { body: text },
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        },
      );

      this.logger.log(`Message successfully sent to ${to}`);
      return response.data;
    } catch (error) {
      const errorData = error.response?.data || error.message;
      this.logger.error(
        `WhatsApp Send Error: ${JSON.stringify(errorData, null, 2)}`,
      );
      throw error;
    }
  }
}
