const SUPABASE_OBJECT_PATH = "/storage/v1/object/public/";
const SUPABASE_RENDER_PATH = "/storage/v1/render/image/public/";

type ResizeMode = "cover" | "contain" | "fill";

/**
 * 把 Supabase Storage 的公开图片地址改成带尺寸参数的转码地址，返回 WebP。
 *
 * 站点 `next.config` 里关掉了 Vercel 图片优化（免费额度会 402），所以以前卡片
 * 直接拉 1600px 原图（单张 300–500KB）。改走 Supabase 的 render 端点后，
 * 卡片封面只需要 30–90KB，首屏明显变快。非 Supabase 地址原样返回。
 */
export function sizedImage(src: string, width: number, quality = 68, mode: ResizeMode = "cover", height?: number): string {
  if (!src || !src.includes(SUPABASE_OBJECT_PATH)) return src;
  try {
    const url = new URL(src);
    url.pathname = url.pathname.replace(SUPABASE_OBJECT_PATH, SUPABASE_RENDER_PATH);
    url.searchParams.set("width", String(Math.round(width)));
    url.searchParams.set("height", String(Math.round(height ?? width)));
    url.searchParams.set("resize", mode);
    url.searchParams.set("quality", String(quality));
    url.searchParams.set("format", "webp");
    return url.toString();
  } catch {
    return src;
  }
}

/** 详情图按宽度缩放、保持比例（不裁切）。 */
export function scaledImage(src: string, width: number, quality = 72): string {
  if (!src || !src.includes(SUPABASE_OBJECT_PATH)) return src;
  try {
    const url = new URL(src);
    url.pathname = url.pathname.replace(SUPABASE_OBJECT_PATH, SUPABASE_RENDER_PATH);
    url.searchParams.set("width", String(Math.round(width)));
    url.searchParams.set("resize", "contain");
    url.searchParams.set("quality", String(quality));
    url.searchParams.set("format", "webp");
    return url.toString();
  } catch {
    return src;
  }
}
