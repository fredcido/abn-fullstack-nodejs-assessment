import { Test } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { CocktailsController } from './cocktails.controller';
import { CocktailsService } from './cocktails.service';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('CocktailsController', () => {
  let controller: CocktailsController;
  let service: CocktailsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [CocktailsController],
      providers: [
        {
          provide: CocktailsService,
          useValue: {
            findAll: vi.fn(),
            findOne: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(CocktailsController);
    service = module.get(CocktailsService);
  });

  describe('GET /cocktails', () => {
    it('should return paginated cocktails', async () => {
      const cocktails = [
        { id: 1, title: 'Mojito', description: 'Minty', price: 5 },
      ];
      vi.spyOn(service, 'findAll').mockResolvedValue({ items: cocktails, total: 1 } as any);

      const result = await controller.searchCocktails();
      expect(result.items).toEqual(cocktails);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(1);
    });

    it('should pass search, page and limit to service', async () => {
      vi.spyOn(service, 'findAll').mockResolvedValue({ items: [], total: 0 } as any);

      await controller.searchCocktails('mint', '2', '5');
      expect(service.findAll).toHaveBeenCalledWith('mint', 2, 5);
    });
  });

  describe('GET /cocktails/:id', () => {
    it('should return a cocktail by id', async () => {
      const cocktail = { id: 1, title: 'Mojito', description: 'Minty', price: 5 };
      vi.spyOn(service, 'findOne').mockResolvedValue(cocktail as any);

      const result = await controller.getCocktail('1');
      expect(result).toEqual(cocktail);
    });

    it('should throw 404 when cocktail not found', async () => {
      vi.spyOn(service, 'findOne').mockResolvedValue(null);

      await expect(controller.getCocktail('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('POST /cocktails', () => {
    it('should create a cocktail and return true', async () => {
      vi.spyOn(service, 'create').mockResolvedValue(undefined);

      const result = await controller.newCocktail({ title: 'New', description: 'Desc', price: 4 } as any);
      expect(result).toBe(true);
    });

    it('should throw 409 on duplicate title', async () => {
      const dbError = new QueryFailedError('INSERT', [], new Error() as any);
      (dbError as any).driverError = { constraint: 'q_unique_title' };
      vi.spyOn(service, 'create').mockRejectedValue(dbError);

      await expect(
        controller.newCocktail({ title: 'Nojito', description: 'Dup', price: 4 } as any),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('PUT /cocktails/:id', () => {
    it('should update and return the cocktail', async () => {
      const updated = { id: 1, title: 'Updated', description: 'New desc', price: 6 };
      vi.spyOn(service, 'findOne').mockResolvedValue({ id: 1 } as any);
      vi.spyOn(service, 'update').mockResolvedValue(updated as any);

      const result = await controller.updateCocktail('1', { title: 'Updated' });
      expect(result).toEqual(updated);
      expect(service.update).toHaveBeenCalledWith(1, { title: 'Updated' });
    });

    it('should throw 404 when cocktail not found', async () => {
      vi.spyOn(service, 'findOne').mockResolvedValue(null);

      await expect(controller.updateCocktail('999', { title: 'X' })).rejects.toThrow(NotFoundException);
    });

    it('should throw 409 on duplicate title', async () => {
      vi.spyOn(service, 'findOne').mockResolvedValue({ id: 1 } as any);
      const dbError = new QueryFailedError('UPDATE', [], new Error() as any);
      (dbError as any).driverError = { constraint: 'q_unique_title' };
      vi.spyOn(service, 'update').mockRejectedValue(dbError);

      await expect(
        controller.updateCocktail('1', { title: 'Nojito' }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
