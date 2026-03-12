import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PriceItem } from './schemas/price.schema';
import { AiService } from '../ai/ai.service';

@Injectable()
export class PricesService {
  private readonly logger = new Logger(PricesService.name);

  constructor(
    @InjectModel(PriceItem.name) private priceModel: Model<PriceItem>,
    private readonly aiService: AiService,
  ) {}

  async searchPrices(query: string) {
    try {
      const vector = await this.aiService.getVector(query);

      return this.priceModel.aggregate([
        {
          $vectorSearch: {
            index: 'vector_index',
            path: 'embedding',
            queryVector: vector,
            numCandidates: 100,
            limit: 10,
          },
        },
        {
          $project: {
            embedding: 0,
            score: { $meta: 'vectorSearchScore' },
          },
        },
      ]);
    } catch (error) {
      this.logger.error(`Vector search failed: ${error.message}`);

      const searchRegex = new RegExp(query.trim(), 'i');
      return this.priceModel
        .find({
          $or: [
            { 'name.en': { $regex: searchRegex } },
            { 'name.zh-Hant': { $regex: searchRegex } },
          ],
        })
        .limit(5)
        .exec();
    }
  }
}
