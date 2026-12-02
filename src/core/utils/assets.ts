/** 将仓库相对资源路径归一化为相对于当前 base 的 URL */
export function resolveAssetUrl(src: string): string {
  if (/^(https?:|data:|blob:|\.?\/)/i.test(src)) {
    if (src.startsWith('/')) return `./${src.replace(/^\/+/, '')}`;
    return src;
  }
  return `./${src}`;
}
