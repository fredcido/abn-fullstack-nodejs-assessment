import { Injectable } from '@nestjs/common';
import { Client as EsClient } from '@elastic/elasticsearch';

const INDEX = 'cocktails';

@Injectable()
export class ElasticSearch {
  private client: EsClient;

  constructor() {
    this.client = new EsClient({ node: process.env.ELASTICSEARCH_HOST });
    this.checkConnection();
  }

  async checkConnection() {
    try {
      const isAlive = await this.client.ping();
      console.log('Elasticsearch cluster is up and running:', isAlive);
    } catch (error) {
      console.error('Elasticsearch cluster is down!', error);
    }
  }

  async createIndex() {
    const exists = await this.client.indices.exists({ index: INDEX });
    if (!exists) {
      await this.client.indices.create({
        index: INDEX,
        body: {
          mappings: {
            properties: {
              title: { type: 'text' },
              description: { type: 'text' },
            },
          },
        },
      });
    }
  }

  async indexCocktail(cocktail: { id: number; title: string; description: string }) {
    await this.client.index({
      index: INDEX,
      id: String(cocktail.id),
      body: {
        title: cocktail.title,
        description: cocktail.description,
      },
    });
  }

  async search(query: string, size = 10, from = 0): Promise<{ ids: number[]; total: number }> {
    const result = await this.client.search({
      index: INDEX,
      body: {
        from,
        size,
        query: {
          multi_match: {
            query,
            fields: ['title', 'description'],
            fuzziness: 'AUTO',
          },
        },
      },
    });

    const total = typeof result.hits.total === 'number'
      ? result.hits.total
      : result.hits.total.value;

    return {
      ids: result.hits.hits.map((hit) => Number(hit._id)),
      total,
    };
  }
}
