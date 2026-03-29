import { Body, Controller, Get, Param, Post, Put, Query, NotFoundException, ConflictException } from '@nestjs/common';
import { ApiTags, ApiQuery } from '@nestjs/swagger';
import { QueryFailedError } from 'typeorm';
import { Cocktails } from './cocktails.entity';
import { CocktailsService } from './cocktails.service';
import { CreateCocktailDto, UpdateCocktailDto, PaginatedResponseDto } from './cocktails.dto';

@ApiTags('cocktails')
@Controller('cocktails')
export class CocktailsController {
  constructor(private readonly cocktailsService: CocktailsService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async searchCocktails(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<PaginatedResponseDto<Cocktails>> {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const { items, total } = await this.cocktailsService.findAll(search, pageNum, limitNum);
    return {
      items,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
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
  async updateCocktail(@Param('id') id: string, @Body() cocktail: UpdateCocktailDto) {
    const existing = await this.cocktailsService.findOne(+id);
    if (!existing) {
      throw new NotFoundException();
    }
    try {
      return await this.cocktailsService.update(+id, cocktail);
    } catch (error) {
      this.rethrowDuplicateTitle(error);
    }
  }

  @Post()
  async newCocktail(@Body() cocktail: CreateCocktailDto) {
    try {
      await this.cocktailsService.create(cocktail as Cocktails);
      return true;
    } catch (error) {
      this.rethrowDuplicateTitle(error);
    }
  }

  private rethrowDuplicateTitle(error: unknown): never {
    if (error instanceof QueryFailedError && error.driverError?.constraint === 'q_unique_title') {
      throw new ConflictException('A cocktail with this title already exists');
    }
    throw error;
  }
}
