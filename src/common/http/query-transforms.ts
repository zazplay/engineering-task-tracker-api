import { Transform } from 'class-transformer';

/** `true`/`false` become booleans; anything else is left for @IsBoolean to reject. */
export const ToBoolean = () =>
  Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  );

/** `?x=a&x=b` and `?x=a,b` → ['a', 'b']. */
export const ToArray = () =>
  Transform(({ value }) =>
    (Array.isArray(value) ? value : [value])
      .flatMap((item: string) => String(item).split(','))
      .filter(Boolean),
  );
