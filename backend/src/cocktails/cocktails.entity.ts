import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Cocktails {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Mojito' })
  @Column()
  title: string;

  @ApiProperty({ example: 'A refreshing cocktail with lime and mint' })
  @Column()
  description: string;

  @ApiProperty({ example: 8 })
  @Column()
  price: number;
}