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

  async findAll(search?: string): Promise<Cocktails[]> {
    if (search) {
      const ids = await this.elasticSearch.search(search);
      if (ids.length === 0) return [];
      return this.usersRepository.find({ where: { id: In(ids) } });
    }
    return this.usersRepository.find();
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
