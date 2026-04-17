import { describe, it, expect } from 'vitest';
import {
  getPaginationParams,
  calculateOffset,
  createPaginatedResponse,
  paginateArray,
  validatePaginationParams,
  getPaginationOptions,
  type PaginationParams,
} from '../../utils/pagination';

function mockRequest(query: Record<string, string> = {}): any {
  return { query };
}

describe('Pagination Utility', () => {
  describe('getPaginationParams', () => {
    it('should return default values when no query params provided', () => {
      const req = mockRequest({});
      const params = getPaginationParams(req);

      expect(params.page).toBe(1);
      expect(params.limit).toBe(50);
      expect(params.sort).toBe('createdAt');
      expect(params.order).toBe('desc');
      expect(params.isPaginated).toBe(false);
    });

    it('should parse page and limit from query', () => {
      const req = mockRequest({ page: '3', limit: '25' });
      const params = getPaginationParams(req);

      expect(params.page).toBe(3);
      expect(params.limit).toBe(25);
      expect(params.isPaginated).toBe(true);
    });

    it('should enforce max limit of 200', () => {
      const req = mockRequest({ page: '1', limit: '500' });
      const params = getPaginationParams(req);

      expect(params.limit).toBe(200);
    });

    it('should enforce minimum page of 1', () => {
      const req = mockRequest({ page: '-5' });
      const params = getPaginationParams(req);

      expect(params.page).toBe(1);
    });

    it('should default limit to 50 when zero is provided', () => {
      const req = mockRequest({ page: '1', limit: '0' });
      const params = getPaginationParams(req);

      expect(params.limit).toBe(50);
    });

    it('should enforce minimum limit of 1 for negative values', () => {
      const req = mockRequest({ page: '1', limit: '-5' });
      const params = getPaginationParams(req);

      expect(params.limit).toBe(1);
    });

    it('should parse sort and order from query', () => {
      const req = mockRequest({ page: '1', sort: 'name', order: 'asc' });
      const params = getPaginationParams(req);

      expect(params.sort).toBe('name');
      expect(params.order).toBe('asc');
    });

    it('should handle non-numeric page gracefully', () => {
      const req = mockRequest({ page: 'abc' });
      const params = getPaginationParams(req);

      expect(params.page).toBe(1);
    });
  });

  describe('calculateOffset', () => {
    it('should return 0 for page 1', () => {
      expect(calculateOffset(1, 50)).toBe(0);
    });

    it('should calculate correct offset for page 2', () => {
      expect(calculateOffset(2, 50)).toBe(50);
    });

    it('should calculate correct offset for page 3 with limit 25', () => {
      expect(calculateOffset(3, 25)).toBe(50);
    });

    it('should calculate correct offset for page 10 with limit 10', () => {
      expect(calculateOffset(10, 10)).toBe(90);
    });
  });

  describe('createPaginatedResponse', () => {
    it('should create properly structured response', () => {
      const data = [{ id: 1 }, { id: 2 }];
      const params: PaginationParams = { page: 1, limit: 10, isPaginated: true };
      const response = createPaginatedResponse(data, 25, params);

      expect(response.data).toEqual(data);
      expect(response.pagination.page).toBe(1);
      expect(response.pagination.limit).toBe(10);
      expect(response.pagination.total).toBe(25);
      expect(response.pagination.totalPages).toBe(3);
      expect(response.pagination.hasNextPage).toBe(true);
      expect(response.pagination.hasPrevPage).toBe(false);
    });

    it('should indicate no next page on last page', () => {
      const data = [{ id: 1 }];
      const params: PaginationParams = { page: 3, limit: 10, isPaginated: true };
      const response = createPaginatedResponse(data, 25, params);

      expect(response.pagination.hasNextPage).toBe(false);
      expect(response.pagination.hasPrevPage).toBe(true);
    });

    it('should handle single page result', () => {
      const data = [{ id: 1 }, { id: 2 }];
      const params: PaginationParams = { page: 1, limit: 50, isPaginated: true };
      const response = createPaginatedResponse(data, 2, params);

      expect(response.pagination.totalPages).toBe(1);
      expect(response.pagination.hasNextPage).toBe(false);
      expect(response.pagination.hasPrevPage).toBe(false);
    });
  });

  describe('paginateArray', () => {
    const items = Array.from({ length: 100 }, (_, i) => ({ id: i + 1 }));

    it('should return all items when isPaginated is false', () => {
      const params: PaginationParams = { page: 1, limit: 50, isPaginated: false };
      const result = paginateArray(items, params);

      expect(result.items.length).toBe(100);
      expect(result.total).toBe(100);
    });

    it('should return first page correctly', () => {
      const params: PaginationParams = { page: 1, limit: 10, isPaginated: true };
      const result = paginateArray(items, params);

      expect(result.items.length).toBe(10);
      expect(result.total).toBe(100);
      expect(result.items[0].id).toBe(1);
      expect(result.items[9].id).toBe(10);
    });

    it('should return second page correctly', () => {
      const params: PaginationParams = { page: 2, limit: 10, isPaginated: true };
      const result = paginateArray(items, params);

      expect(result.items.length).toBe(10);
      expect(result.items[0].id).toBe(11);
      expect(result.items[9].id).toBe(20);
    });

    it('should handle last page with fewer items', () => {
      const params: PaginationParams = { page: 4, limit: 30, isPaginated: true };
      const result = paginateArray(items, params);

      expect(result.items.length).toBe(10);
      expect(result.total).toBe(100);
    });

    it('should return empty array for out-of-range page', () => {
      const params: PaginationParams = { page: 20, limit: 10, isPaginated: true };
      const result = paginateArray(items, params);

      expect(result.items.length).toBe(0);
      expect(result.total).toBe(100);
    });
  });

  describe('validatePaginationParams', () => {
    it('should validate correct params', () => {
      const params: PaginationParams = { page: 1, limit: 50, isPaginated: true };
      const result = validatePaginationParams(params);

      expect(result.valid).toBe(true);
    });

    it('should reject page less than 1', () => {
      const params: PaginationParams = { page: 0, limit: 50, isPaginated: true };
      const result = validatePaginationParams(params);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('Page');
    });

    it('should reject limit greater than 200', () => {
      const params: PaginationParams = { page: 1, limit: 300, isPaginated: true };
      const result = validatePaginationParams(params);

      expect(result.valid).toBe(false);
      expect(result.error).toContain('Limit');
    });

    it('should reject limit less than 1', () => {
      const params: PaginationParams = { page: 1, limit: 0, isPaginated: true };
      const result = validatePaginationParams(params);

      expect(result.valid).toBe(false);
    });
  });

  describe('getPaginationOptions', () => {
    it('should return correct offset and limit for page 1', () => {
      const params: PaginationParams = { page: 1, limit: 50, isPaginated: true };
      const options = getPaginationOptions(params);

      expect(options.offset).toBe(0);
      expect(options.limit).toBe(50);
    });

    it('should return correct offset for page 3 with limit 25', () => {
      const params: PaginationParams = { page: 3, limit: 25, isPaginated: true };
      const options = getPaginationOptions(params);

      expect(options.offset).toBe(50);
      expect(options.limit).toBe(25);
    });
  });
});
