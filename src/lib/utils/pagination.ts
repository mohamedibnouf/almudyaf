export const PAGE_SIZE = 20;

export function pageRange(page: number, pageSize = PAGE_SIZE) {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const from = (safePage - 1) * pageSize;
  const to = from + pageSize - 1;
  return { from, to, page: safePage };
}

export function totalPages(count: number, pageSize = PAGE_SIZE) {
  return Math.max(1, Math.ceil(count / pageSize));
}

export function paginateItems<T>(items: T[], page: number, pageSize = PAGE_SIZE) {
  const { from, to, page: current } = pageRange(page, pageSize);
  return {
    data: items.slice(from, to + 1),
    count: items.length,
    page: current,
  };
}
