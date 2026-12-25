/** Postgres returns `numeric` as a string; expose it as a number. */
export const numericTransformer = {
  to: (value: number | null) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
