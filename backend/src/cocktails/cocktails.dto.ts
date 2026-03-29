import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginatedResponseDto<T> {
  items: T[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;

  @ApiProperty()
  totalPages: number;
}

export class CreateCocktailDto {
  @ApiProperty({ example: 'Mojito' })
  title: string;

  @ApiProperty({ example: 'A refreshing cocktail with lime and mint' })
  description: string;

  @ApiProperty({ example: 8 })
  price: number;
}

export class UpdateCocktailDto {
  @ApiPropertyOptional({ example: 'Mojito' })
  title?: string;

  @ApiPropertyOptional({ example: 'A refreshing cocktail with lime and mint' })
  description?: string;

  @ApiPropertyOptional({ example: 8 })
  price?: number;
}
