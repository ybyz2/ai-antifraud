import type { Plugin } from 'vite';

const WOFF_FALLBACK_RE = /,\s*url\([^)]+\.woff\)\s*format\(['"]woff['"]\)/g;

/**
 * 现代浏览器均已原生支持 woff2。构建时剥离 @fontsource CSS 中的旧版 .woff 回退，
 * 避免 dist/assets 产出数百个永远不会被现代浏览器请求的冗余 .woff 文件。
 */
export function woff2OnlyFontsource(): Plugin {
  return {
    name: 'huanju-woff2-only-fontsource',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('@fontsource') || !id.endsWith('.css')) return null;
      const next = code.replace(WOFF_FALLBACK_RE, '');
      if (next === code) return null;
      return { code: next, map: null };
    },
  };
}
