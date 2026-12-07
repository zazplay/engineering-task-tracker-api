export interface PageRequest {
  /** 1-based; page * pageSize must stay a safe integer. */
  page: number;
  pageSize: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
