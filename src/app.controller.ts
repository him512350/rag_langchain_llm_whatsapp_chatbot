import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';
import { PricesService } from './modules/prices/prices.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly pricesService: PricesService,
  ) {}

  @Get('health')
  getHealth() {
    return { status: 'OK', uptime: process.uptime() };
  }

  @Get('search')
  async testSearch(@Query('q') query: string) {
    return this.pricesService.searchPrices(query);
  }
}
