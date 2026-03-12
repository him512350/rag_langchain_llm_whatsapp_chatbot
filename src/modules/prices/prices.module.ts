import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PricesService } from './prices.service';
import { PriceItem, PriceSchema } from './schemas/price.schema';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: PriceItem.name, schema: PriceSchema }]),
    AiModule,
  ],
  providers: [PricesService],
  exports: [PricesService],
})
export class PricesModule {}
