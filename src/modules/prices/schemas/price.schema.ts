import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type PriceDocument = HydratedDocument<PriceItem>;

@Schema({ timestamps: true })
export class PriceItem {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ type: Object })
  brand: { en: string; 'zh-Hant': string; 'zh-Hans': string };

  @Prop({ type: Object })
  name: { en: string; 'zh-Hant': string; 'zh-Hans': string };

  @Prop({ type: Object })
  cat1Name: { en: string; 'zh-Hant': string; 'zh-Hans': string };

  @Prop({ type: Array })
  prices: { supermarketCode: string; price: string }[];

  @Prop({ default: Date.now })
  scrapedAt: Date;

  @Prop({ type: [Number] })
  embedding: number[];
}

export const PriceSchema = SchemaFactory.createForClass(PriceItem);
