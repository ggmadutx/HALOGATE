/**
 * Pagination Utility
 *
 * Provides consistent pagination support across all API endpoints.
 * Default: 50 items per page, max 200.
 * Backward compatible: if no `page` param is provided, returns all results.
 */

import type { Request } from "express";

export interface PaginationParams {
  page: number;
  limit: number;
  sort?: string;
  order?: "asc" | "desc";
  isPaginated: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Parse pagination parameters from request query.
 * If no `page` param is provided, isPaginated will be false (backward compat).
 */
export function getPaginationParams(req: Request): PaginationParams {
  const hasPageParam = req.query.page !== undefined;
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit as string) || 50));
  const sort = (req.query.sort as string) || "createdAt";
  const order = (req.query.order as "asc" | "desc") || "desc";

  return { page, limit, sort, order, isPaginated: hasPageParam };
}

/**
 * Calculate pagination offset
 */
export function calculateOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

/**
 * Create paginated response wrapper
 */
export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  params: PaginationParams,
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / params.limit);
  const hasNextPage = params.page < totalPages;
  const hasPrevPage = params.page > 1;

  return {
    data,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
  };
}

/**
 * Apply pagination to an in-memory array.
 * If isPaginated is false, returns all items (backward compat).
 */
export function paginateArray<T>(
  items: T[],
  params: PaginationParams,
): { items: T[]; total: number } {
  if (!params.isPaginated) {
    return { items, total: items.length };
  }
  const total = items.length;
  const offset = calculateOffset(params.page, params.limit);
  const paginated = items.slice(offset, offset + params.limit);
  return { items: paginated, total };
}

/**
 * Helper: respond with paginated or full array depending on params.
 * Backward compatible - returns raw array if no pagination requested.
 */
export function respondWithPagination<T>(items: T[], params: PaginationParams, res: any): void {
  if (!params.isPaginated) {
    res.json(items);
    return;
  }
  const { items: paginated, total } = paginateArray(items, params);
  res.json(createPaginatedResponse(paginated, total, params));
}

/**
 * Add pagination headers to response
 */
export function addPaginationHeaders(
  res: any,
  total: number,
  params: PaginationParams,
  baseUrl: string,
): void {
  const totalPages = Math.ceil(total / params.limit);

  res.setHeader("X-Total-Count", total.toString());
  res.setHeader("X-Page", params.page.toString());
  res.setHeader("X-Per-Page", params.limit.toString());
  res.setHeader("X-Total-Pages", totalPages.toString());

  const links: string[] = [];

  if (params.page > 1) {
    links.push(`<${baseUrl}?page=1&limit=${params.limit}>; rel="first"`);
  }

  if (params.page > 1) {
    links.push(`<${baseUrl}?page=${params.page - 1}&limit=${params.limit}>; rel="prev"`);
  }

  if (params.page < totalPages) {
    links.push(`<${baseUrl}?page=${params.page + 1}&limit=${params.limit}>; rel="next"`);
  }

  if (params.page < totalPages) {
    links.push(`<${baseUrl}?page=${totalPages}&limit=${params.limit}>; rel="last"`);
  }

  if (links.length > 0) {
    res.setHeader("Link", links.join(", "));
  }
}

/**
 * Validate pagination parameters
 */
export function validatePaginationParams(params: PaginationParams): {
  valid: boolean;
  error?: string;
} {
  if (params.page < 1) {
    return { valid: false, error: "Page must be >= 1" };
  }

  if (params.limit < 1 || params.limit > 200) {
    return { valid: false, error: "Limit must be between 1 and 200" };
  }

  if (params.order && !["asc", "desc"].includes(params.order)) {
    return { valid: false, error: 'Order must be "asc" or "desc"' };
  }

  return { valid: true };
}

/**
 * SQL/Drizzle pagination helper
 */
export interface QueryPaginationOptions {
  offset: number;
  limit: number;
}

export function getPaginationOptions(params: PaginationParams): QueryPaginationOptions {
  return {
    offset: calculateOffset(params.page, params.limit),
    limit: params.limit,
  };
}
