import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const VIRTUAL_ID = 'virtual:video-manifest';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const MEDIA_RE = /\.(mp4|webm|jpe?g|png|webp)$/i;

/**
 * 扫描 public/videos/，把实际存在的视频与海报文件名列表作为虚拟模块导出。
 * 这样关卡在构建时就知道哪些素材已放入，缺失的素材直接显示占位，不会发出 404 请求。
 */
export function videoManifest(root = process.cwd()): Plugin {
  const dir = path.resolve(root, 'public/videos');
  const list = () => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => MEDIA_RE.test(f)).sort() : []);
  return {
    name: 'huanju-video-manifest',
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return `export default ${JSON.stringify(list())};`;
    },
    configureServer(server) {
      server.watcher.add(dir);
      const refresh = (file: string) => {
        if (!path.resolve(file).startsWith(dir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}
