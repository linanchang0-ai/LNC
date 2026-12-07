/**
 * Normaliza un texto para comparaciones sin sensibilidad a mayusculas,
 * acentos y espacios repetidos. Util para la busqueda de productos y la
 * coincidencia de colores, de modo que "mexico" encuentre "Mexico".
 */
export function normalizeSearchText(value: string | undefined | null): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normaliza un segmento de ruta (slug) para compararlo con el catálogo:
 * los caracteres no ASCII pueden llegar percent-encodeados en la URL, así que
 * se decodifica y se aplica normalización Unicode NFC antes de comparar.
 */
export function normalizeRouteSlug(value: string | undefined | null): string {
  const raw = value ?? "";
  try {
    return decodeURIComponent(raw).normalize("NFC").trim();
  } catch {
    return raw.normalize("NFC").trim();
  }
}

/**
 * 去掉商品名里供应商附注的中文括号内容，
 * 例如 "Camiseta de local de México（球员2026墨西哥主场）" → "Camiseta de local de México"。
 * 只处理含中文的括号，不会动正常西语括号，例如 "(tallas S-4XL)"。
 */
export function stripSupplierNote(value: string | undefined | null): string {
  const text = (value ?? "").trim();
  if (!text) return "";
  const cleaned = text
    .replace(/（[^）]*）/g, "")
    .replace(/\([^)]*[\u4e00-\u9fff][^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || text;
}
