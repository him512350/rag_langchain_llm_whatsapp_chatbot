export interface ScrapedProduct {
  code: number | string;
  brand: Brand;
  name: Brand;
  cat1Name: Brand;
  cat2Name: Brand;
  cat3Name: Brand;
  prices: Price[];
  offers: Brand[];
}

export interface Brand {
  en: string;
  'zh-Hant': string;
  'zh-Hans': string;
  supermarketCode?: string;
}

export interface Price {
  supermarketCode: string;
  price: string;
}
