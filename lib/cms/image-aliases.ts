const ALIAS_PAIRS: Array<[string, string]> = [
  ["program.usa-classic.image", "usaClassic.heroImage"],
  ["program.usa-classic.image.alt", "usaClassic.heroImage.alt"],
];

const ALIAS_MAP = new Map<string, string>();
for (const [left, right] of ALIAS_PAIRS) {
  ALIAS_MAP.set(left, right);
  ALIAS_MAP.set(right, left);
}

export function aliasKey(key: string) {
  return ALIAS_MAP.get(key) ?? null;
}

export function keysWithAlias(key: string) {
  const alias = aliasKey(key);
  return alias ? [key, alias] : [key];
}

export function firstMappedValue(map: Record<string, string> | undefined, key: string) {
  if (!map) return undefined;
  for (const candidate of keysWithAlias(key)) {
    const value = map[candidate];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

export function firstMappedStyle<T>(map: Record<string, T> | undefined, key: string) {
  if (!map) return undefined;
  for (const candidate of keysWithAlias(key)) {
    if (map[candidate]) return map[candidate];
  }
  return undefined;
}

export function writeAliasedValue(map: Record<string, string>, key: string, value: string) {
  const next = { ...map };
  for (const candidate of keysWithAlias(key)) {
    if (value) next[candidate] = value;
    else delete next[candidate];
  }
  return next;
}

export function writeAliasedStyle<T>(map: Record<string, T>, key: string, value: T | undefined) {
  const next = { ...map };
  for (const candidate of keysWithAlias(key)) {
    if (!value) delete next[candidate];
    else next[candidate] = value;
  }
  return next;
}

export function mirrorImageAliases<T extends { images: Record<string, string>; texts: Record<string, string>; styles: Record<string, unknown> }>(
  input: T,
): T {
  const images = { ...input.images };
  const texts = { ...input.texts };
  const styles = { ...input.styles };
  for (const [left, right] of ALIAS_PAIRS) {
    if (left.endsWith(".alt")) {
      const value = texts[left] || texts[right];
      if (value) {
        texts[left] = texts[left] || value;
        texts[right] = texts[right] || value;
      }
      continue;
    }
    const image = images[left] || images[right];
    if (image) {
      images[left] = images[left] || image;
      images[right] = images[right] || image;
    }
    const style = styles[left] || styles[right];
    if (style) {
      styles[left] = styles[left] || style;
      styles[right] = styles[right] || style;
    }
  }
  return { ...input, images, texts, styles };
}
