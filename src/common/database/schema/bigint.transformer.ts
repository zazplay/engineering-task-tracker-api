import type { ValueTransformer } from 'typeorm';

// pg returns bigint as a string.
export const bigintToNumber: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
