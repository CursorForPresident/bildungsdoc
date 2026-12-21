export function programColumns(count: number) {
  if (count > 0 && count % 4 === 0) return "grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4";
  if (count > 0 && count % 3 === 0) return "grid-cols-1 gap-4 lg:grid-cols-3";
  if (count > 0 && count % 2 === 0) return "grid-cols-1 gap-4 sm:grid-cols-2";
  return "grid-cols-1 gap-4";
}

export function isWideProgramGrid(count: number) {
  return count % 2 !== 0 && count % 3 !== 0 && count % 4 !== 0;
}
