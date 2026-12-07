import type { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import type { Page, PageRequest } from '../pagination/page.js';

export async function paginate<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  { page, pageSize }: PageRequest,
): Promise<Page<T>> {
  const [items, total] = await query
    .offset((page - 1) * pageSize)
    .limit(pageSize)
    .getManyAndCount();
  return { items, total, page, pageSize };
}
