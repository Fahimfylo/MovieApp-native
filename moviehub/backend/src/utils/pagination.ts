export function paginate(page: number, limit: number) {
  const skip = (page - 1) * limit;
  return { skip, limit };
}

export function buildPaginationMeta(total: number, page: number, limit: number) {
  return {
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    total,
  };
}

export function buildResponse<T>(data: T, total?: number, page?: number, limit?: number) {
  const response: { data: T; meta?: { page: number; limit: number; totalPages: number; total: number } } = { data };
  if (total !== undefined && page !== undefined && limit !== undefined) {
    response.meta = buildPaginationMeta(total, page, limit);
  }
  return response;
}
