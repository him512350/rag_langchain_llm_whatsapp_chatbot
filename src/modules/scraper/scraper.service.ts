import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { PriceItem } from '../prices/schemas/price.schema';
import { ScrapedProduct } from './interfaces/scraped-product.interface';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class ScraperService {
  constructor(
    @InjectModel(PriceItem.name) private priceModel: Model<PriceItem>,
  ) {}

  @Cron('0 0 9 * * *')
  async handleDailySync() {
    await this.fetchAndSyncData();
  }

  async fetchAndSyncData() {
    const url =
      'https://online-price-watch.consumer.org.hk/opw/opendata/pricewatch.json';
    const { data } = await axios.get<ScrapedProduct[]>(url);

    const operations = data.map((item) => {

      const updateData: Partial<PriceItem> = {
        code: item.code.toString(),
        brand: item.brand,
        name: item.name,
        cat1Name: item.cat1Name,
        prices: item.prices,
      };

      return {
        updateOne: {
          filter: { code: item.code.toString() },
          update: { $set: updateData },
          upsert: true,
        },
      };
    });

    await this.priceModel.bulkWrite(operations as any);

    return { status: 'success', count: data.length };
  }
}
