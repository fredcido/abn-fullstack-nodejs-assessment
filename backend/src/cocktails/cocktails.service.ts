import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Cocktails } from './cocktails.entity';
import { ElasticSearch } from '../elasticsearch.service';

@Injectable()
export class CocktailsService implements OnModuleInit {
  constructor(
    @InjectRepository(Cocktails)
    private usersRepository: Repository<Cocktails>,
    private readonly elasticSearch: ElasticSearch,
  ) {}

  async onModuleInit() {
    await this.elasticSearch.createIndex();
    const cocktails = await this.usersRepository.find();
    for (const cocktail of cocktails) {
      await this.elasticSearch.indexCocktail(cocktail);
    }
  }

  async findAll(search?: string, page = 1, limit = 10): Promise<{ items: Cocktails[]; total: number }> {
    const skip = (page - 1) * limit;

    if (search) {
      const { ids, total } = await this.elasticSearch.search(search, limit, skip);
      if (ids.length === 0) return { items: [], total: 0 };
      const items = await this.usersRepository.find({ where: { id: In(ids) } });
      return { items, total };
    }

    const [items, total] = await this.usersRepository.findAndCount({ skip, take: limit });
    return { items, total };
  }

  findOne(id: number): Promise<Cocktails | null> {
    return this.usersRepository.findOneBy({ id });
  }

  async create(cocktail: Cocktails) {
    const result = await this.usersRepository.insert(cocktail);
    const id = result.identifiers[0].id;
    await this.elasticSearch.indexCocktail({ ...cocktail, id });
    return result;
  }

  async update(id: number, cocktail: Partial<Cocktails>) {
    await this.usersRepository.update(id, cocktail);
    const updated = await this.findOne(id);
    if (updated) {
      await this.elasticSearch.indexCocktail(updated);
    }
    return updated;
  }
}
