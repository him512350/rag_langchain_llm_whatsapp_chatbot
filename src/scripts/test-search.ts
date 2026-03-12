import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { PricesService } from '../modules/prices/prices.service';

async function testSearch() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const pricesService = app.get(PricesService);

  const testQueries = ['soda', 'yogurt'];

  console.log('--- 🔍 Starting Semantic Search Test ---');

  for (const query of testQueries) {
    console.log(`\nTesting Query: "${query}"`);
    const results = await pricesService.searchPrices(query);

    if (results.length === 0) {
      console.log('No results found. Check if migration finished!');
    } else {
      results.forEach((item, index) => {
        const name = item.name['zh-Hant'] || item.name.en;
        const score = item.score ? `(Score: ${item.score.toFixed(4)})` : '';
        console.log(`${index + 1}. ${name} ${score}`);
      });
    }
  }

  await app.close();
}

testSearch();
