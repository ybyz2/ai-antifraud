import type { ReactNode } from 'react';
import { FileArchive, FileCode2, FolderOpen, Trash2 } from 'lucide-react';
import styles from './DesktopOS.module.css';

export interface ExplorerFileItem {
  id: string;
  name: string;
  kind: 'zip' | 'exe' | 'doc';
  size: string;
  date: string;
  note?: string;
}

interface FileExplorerProps {
  pathLabel: string;
  files: ExplorerFileItem[];
  onOpenFile: (file: ExplorerFileItem) => void;
  onDeleteFile?: (file: ExplorerFileItem) => void;
  renderRow?: (file: ExplorerFileItem, defaultRow: ReactNode) => ReactNode;
  emptyText?: string;
}

export function FileExplorer({
  pathLabel,
  files,
  onOpenFile,
  onDeleteFile,
  renderRow,
  emptyText = '文件夹为空',
}: FileExplorerProps) {
  return (
    <div className={styles.explorer}>
      <div className={styles.explorerBar}>
        <FolderOpen size={15} aria-hidden="true" />
        <span>{pathLabel}</span>
      </div>

      {files.length === 0 ? (
        <div className={styles.explorerEmpty}>{emptyText}</div>
      ) : (
        <div className={styles.fileTable}>
          <div className={styles.fileHead}>
            <span>名称</span>
            <span>大小</span>
            <span>修改日期</span>
            <span>操作</span>
          </div>
          {files.map((file) => {
            const row = (
              <div className={styles.fileRow}>
                <button
                  type="button"
                  className={styles.fileOpenBtn}
                  onClick={() => onOpenFile(file)}
                >
                  {file.kind === 'zip' ? (
                    <FileArchive size={16} aria-hidden="true" />
                  ) : (
                    <FileCode2 size={16} aria-hidden="true" />
                  )}
                  <span className={styles.fileNameCell}>{file.name}</span>
                </button>
                <span className={styles.fileSizeCell}>{file.size}</span>
                <span className={styles.fileDateCell}>{file.date}</span>
                <div className={styles.fileOps}>
                  <button
                    type="button"
                    className={styles.fileActionBtn}
                    onClick={() => onOpenFile(file)}
                  >
                    {file.kind === 'zip' ? '解压' : '运行'}
                  </button>
                  {onDeleteFile && (
                    <button
                      type="button"
                      className={styles.fileDeleteBtn}
                      aria-label={`删除 ${file.name}`}
                      onClick={() => onDeleteFile(file)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
            return <div key={file.id}>{renderRow ? renderRow(file, row) : row}</div>;
          })}
        </div>
      )}
    </div>
  );
}
