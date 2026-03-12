import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AiService } from '../modules/ai/ai.service';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PriceItem } from '../modules/prices/schemas/price.schema';

async function migrate() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const aiService = app.get(AiService);
  const priceModel = app.get<Model<PriceItem>>(getModelToken(PriceItem.name));

  console.log('--- Starting Embedding Migration ---');

  const itemsToUpdate = await priceModel.find({
    $or: [{ embedding: { $exists: false } }, { embedding: { $size: 0 } }],
  });

  console.log(`Found ${itemsToUpdate.length} items to process.`);

  for (const item of itemsToUpdate) {
    try {
      const textToEmbed = item.name['zh-Hant'] || item.name.en;

      if (textToEmbed) {
        const vector = await aiService.getVector(textToEmbed);

        await priceModel.updateOne(
          { _id: item._id },
          { $set: { embedding: vector } },
        );

        console.log(`Processed: ${textToEmbed.substring(0, 20)}...`);
      }
    } catch (error) {
      console.error(`Failed item ${item._id}:`, error.message);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  console.log('--- Migration Complete! ---');
  await app.close();
}

migrate();
