import manifest from 'virtual:video-manifest';

const AVAILABLE = new Set(manifest);

/** public/videos/ 下是否已放入该文件（构建时扫描结果） */
export function isVideoAvailable(file: string): boolean {
  return AVAILABLE.has(file);
}
