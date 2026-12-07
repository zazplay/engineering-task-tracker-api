import { Transform } from 'class-transformer';

/** `?flag=true` → true; anything else → false. */
export const ToBoolean = () =>
  Transform(({ value }) => value === true || value === 'true');

/** `?x=a&x=b` and `?x=a,b` → ['a', 'b']. */
export const ToArray = () =>
  Transform(({ value }) =>
    (Array.isArray(value) ? value : [value])
      .flatMap((item: string) => String(item).split(','))
      .filter(Boolean),
  );
