import type { CmsVariable } from "@/lib/cms/studio";

const TOKEN = /\{\{\s*([a-z][a-z0-9_]{1,31})\s*\}\}/g;

export function expandVariables(text: string, variables: CmsVariable[] | undefined) {
  if (!text.includes("{{")) return text;
  const map = new Map((variables ?? []).map((item) => [item.key, item.value]));
  return text.replace(TOKEN, (full, key: string) => map.get(key) ?? full);
}

export function listVariableTokens(variables: CmsVariable[] | undefined) {
  return (variables ?? []).map((item) => `{{${item.key}}}`);
}
