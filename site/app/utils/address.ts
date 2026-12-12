export type Page = { title: string; titles?: Record<string, string>; path?: string; machines?: boolean; bios?: number }

/** Where a page is: one address, or one for each machine. The Welcome page, "/", is at /ace, /kim and so on. */
export const addressFor = (page: { path?: string; machines?: boolean }, machine: string) =>
  page.machines ? `/${machine}${page.path === '/' ? '' : page.path}` : page.path!

/** What a page is called: the same for every machine, but for one with a title of its own ("titles" in data/contents.json). */
export const titleFor = (page: Page, machine: string) => page.titles?.[machine] ?? page.title
