/// <reference types="vite/client" />

declare module 'virtual:video-manifest' {
  /** public/videos/ 下实际存在的素材文件名（构建时扫描） */
  const files: string[];
  export default files;
}
