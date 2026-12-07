import type { EntitySchemaColumnOptions } from 'typeorm';

// Constraint names: pk_<table>, fk_<table>_<column>, uq_, ck_, ix_.

export function uuidPrimaryColumn(table: string): EntitySchemaColumnOptions {
  return {
    type: 'uuid',
    primary: true,
    primaryKeyConstraintName: `pk_${table}`,
    // Not `default: gen_random_uuid()`: TypeORM reads it back as generated
    // and would re-create it on every migration:generate.
    generated: 'uuid',
  };
}

export const createdAtColumn: EntitySchemaColumnOptions = {
  name: 'created_at',
  type: 'timestamptz',
  createDate: true,
  default: () => 'now()',
};

export const updatedAtColumn: EntitySchemaColumnOptions = {
  name: 'updated_at',
  type: 'timestamptz',
  updateDate: true,
  default: () => 'now()',
};

export function auditableColumns(table: string) {
  return {
    id: uuidPrimaryColumn(table),
    createdAt: createdAtColumn,
    updatedAt: updatedAtColumn,
  };
}

export function notBlank(column: string): string {
  return `btrim("${column}") <> ''`;
}
