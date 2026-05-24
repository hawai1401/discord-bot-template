type NullAndUndefined = null | undefined;
type NullOrAndUndefined = null | undefined | NullAndUndefined;
export type OptionalValue<T, U extends NullOrAndUndefined = NullAndUndefined> =
  | T
  | U;
export type Optional<
  T,
  U extends NullOrAndUndefined = NullAndUndefined,
  V extends NullOrAndUndefined = NullAndUndefined,
> = { [P in keyof T]?: OptionalValue<T[P], U> } | V;

export type Partial<T, U extends NullOrAndUndefined = NullAndUndefined> = {
  [P in keyof T]?: OptionalValue<T[P], U>;
};

export type RequiredValue<T> = Exclude<T, null | undefined>;
export type Required<T> = {
  [P in keyof T]: RequiredValue<T[P]>;
};
