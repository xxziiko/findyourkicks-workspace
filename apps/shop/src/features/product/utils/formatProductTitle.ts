export function formatProductTitle(title: string) {
  return title.replace(/<\/?b>/gi, '');
}
