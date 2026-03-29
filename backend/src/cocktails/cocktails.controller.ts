import { Body, Controller, Get, Param, Post, Put, Query, NotFoundException, ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { Cocktails } from './cocktails.entity';
import { CocktailsService } from './cocktails.service';

@Controller('cocktails')
export class CocktailsController {
  constructor(private readonly cocktailsService: CocktailsService) {}

  @Get()
  searchCocktails(@Query('search') search?: string): Promise<Cocktails[]> {
    return this.cocktailsService.findAll(search);
  }

  @Get(':id')
  async getCocktail(@Param('id') id: string): Promise<Cocktails> {
    const cocktail = await this.cocktailsService.findOne(+id);
    if (!cocktail) {
      throw new NotFoundException();
    }
    return cocktail;
  }

  @Put(':id')
  async updateCocktail(@Param('id') id: string, @Body() cocktail: Partial<Cocktails>) {
    const existing = await this.cocktailsService.findOne(+id);
    if (!existing) {
      throw new NotFoundException();
    }
    try {
      return await this.cocktailsService.update(+id, cocktail);
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.constraint === 'q_unique_title') {
        throw new ConflictException('A cocktail with this title already exists');
      }
      throw error;
    }
  }

  @Post()
  async newCocktail(@Body() cocktail: Cocktails) {
    try {
      await this.cocktailsService.create(cocktail);
      return true;
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.constraint === 'q_unique_title') {
        throw new ConflictException('A cocktail with this title already exists');
      }
      throw error;
    }
  }
}
