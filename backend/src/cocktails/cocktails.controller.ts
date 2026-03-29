import { Body, Controller, Get, Param, Post, Put, Query, NotFoundException, ConflictException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { QueryFailedError } from 'typeorm';
import { Cocktails } from './cocktails.entity';
import { CocktailsService } from './cocktails.service';
import { CreateCocktailDto, UpdateCocktailDto, PaginatedResponseDto } from './cocktails.dto';

@ApiTags('cocktails')
@Controller('cocktails')
export class CocktailsController {
  constructor(private readonly cocktailsService: CocktailsService) {}

  @Get()
  @ApiOperation({ summary: 'List all cocktails or search by query' })
  @ApiQuery({ name: 'search', required: false, description: 'Fuzzy search on title and description' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Paginated list of cocktails' })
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
  @ApiOperation({ summary: 'Get a cocktail by ID' })
  @ApiParam({ name: 'id', description: 'Cocktail ID' })
  @ApiResponse({ status: 200, description: 'The cocktail', type: Cocktails })
  @ApiResponse({ status: 404, description: 'Cocktail not found' })
  async getCocktail(@Param('id') id: string): Promise<Cocktails> {
    const cocktail = await this.cocktailsService.findOne(+id);
    if (!cocktail) {
      throw new NotFoundException();
    }
    return cocktail;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a cocktail' })
  @ApiParam({ name: 'id', description: 'Cocktail ID' })
  @ApiResponse({ status: 200, description: 'The updated cocktail', type: Cocktails })
  @ApiResponse({ status: 404, description: 'Cocktail not found' })
  @ApiResponse({ status: 409, description: 'A cocktail with this title already exists' })
  async updateCocktail(@Param('id') id: string, @Body() cocktail: UpdateCocktailDto) {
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
  @ApiOperation({ summary: 'Create a new cocktail' })
  @ApiResponse({ status: 201, description: 'Cocktail created successfully' })
  @ApiResponse({ status: 409, description: 'A cocktail with this title already exists' })
  async newCocktail(@Body() cocktail: CreateCocktailDto) {
    try {
      await this.cocktailsService.create(cocktail as Cocktails);
      return true;
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.constraint === 'q_unique_title') {
        throw new ConflictException('A cocktail with this title already exists');
      }
      throw error;
    }
  }
}
