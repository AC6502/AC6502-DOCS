export type Page = { title: string; path?: string; machines?: boolean; bios?: number }

/** Where a page is: one address, or one for each machine. The Welcome page, "/", is at /ace, /kim and so on. */
export const addressFor = (page: { path?: string; machines?: boolean }, machine: string) =>
  page.machines ? `/${machine}${page.path === '/' ? '' : page.path}` : page.path!
