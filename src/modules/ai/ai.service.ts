import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';

@Injectable()
export class AiService {
  private llm: ChatOpenAI;
  private embeddings: OpenAIEmbeddings;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('LLM_KEY');
    const baseURL = this.configService.get<string>('LLM_URL');

    this.llm = new ChatOpenAI({
      apiKey: apiKey,
      configuration: { baseURL: baseURL },
      modelName: 'gpt-5.4',
      temperature: 0.7,
    });

    this.embeddings = new OpenAIEmbeddings({
      apiKey: apiKey,
      configuration: { baseURL: baseURL },
      modelName: 'text-embedding-3-large',
    });
  }

  async getVector(text: string): Promise<number[]> {
    try {
      return await this.embeddings.embedQuery(text);
    } catch (error) {
      console.error('Embedding Error:', error.message);
      throw error;
    }
  }

  async generateResponse(context: string, question: string): Promise<string> {
    const prompt = ChatPromptTemplate.fromTemplate(`
      You are "PriceGor", a smart HK Supermarket expert. 
  
  CONTEXT DATA:
  {context}

  INSTRUCTIONS:
  1. Carefully look at the CONTEXT DATA. 
  2. If the products in the DATA clearly match the user's intent (e.g., user asks for "coke" and you find "Coca Cola"), DO NOT say "I can't find it." Just present the prices directly.
  3. ONLY say "I found similar items" if the results are actually different (e.g., user asks for "Steak" but you only found "Chicken").
  4. Compare the prices across supermarkets.

  User's Question: {question}
    `);

    const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());
    return chain.invoke({ context, question });
  }
}
