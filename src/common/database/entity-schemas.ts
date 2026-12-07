import type { EntitySchema } from 'typeorm';

/**
 * TypeORM mappings of the domain classes. Domain classes stay free of ORM
 * decorators; their persistence is described here with `EntitySchema`.
 */
export const ENTITY_SCHEMAS: EntitySchema[] = [];
