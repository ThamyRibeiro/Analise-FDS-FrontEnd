export type PaginationProps = {
  label?: string;
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizes?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};
