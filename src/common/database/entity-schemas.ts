import type { EntitySchema } from 'typeorm';

/**
 * Composition root of the persistence mappings: the one place that lists every
 * feature's `EntitySchema` (from `modules/<feature>/repositories/*.schema.ts`).
 * Both the Nest app and the migrations CLI read it, so they always see the
 * same model. Domain classes stay free of ORM decorators.
 */
export const ENTITY_SCHEMAS: EntitySchema[] = [];
