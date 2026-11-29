import { useState } from 'react';
import { ScanFace, AlertTriangle, CheckCircle2, Eye } from 'lucide-react';
import clsx from 'clsx';
import { Dialog } from '../../ui/Dialog';
import { DEEPFAKE_HOTSPOTS, type DeepfakeHotspot } from './script';
import styles from './Level.module.css';

interface DeepfakeInspectDialogProps {
  open: boolean;
  onClose: () => void;
  portraitSrc: string;
  hostName: string;
}

export function DeepfakeInspectDialog({
  open,
  onClose,
  portraitSrc,
  hostName,
}: DeepfakeInspectDialogProps) {
  const [selectedId, setSelectedId] = useState<DeepfakeHotspot['id']>('eyes');
  const [imgErr, setImgErr] = useState(false);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="画面细节放大检视 · AI 伪造痕迹分析"
      className={styles.inspectDialog}
    >
      <div className={styles.inspectBody}>
        <div className={styles.forensicStage}>
          {!imgErr ? (
            <img
              src={portraitSrc}
              alt={`${hostName} 放大面部画面`}
              className={styles.forensicPortrait}
              onError={() => setImgErr(true)}
            />
          ) : (
            <div className={styles.forensicFallback}>
              <ScanFace size={56} aria-hidden="true" />
              <span>实时人像放大帧 · {hostName}</span>
            </div>
          )}

          <div className={styles.forensicScanGrid} aria-hidden="true" />

          <div className={styles.forensicHudTop}>
            <span className={styles.forensicRecChip}>
              <Eye size={13} aria-hidden="true" />
              <span>2.4× 面部细节放大</span>
            </span>
            <span className={styles.forensicRiskChip}>
              <AlertTriangle size={13} aria-hidden="true" />
              <span>疑似 AI 实时换脸 · 风险 96.4%</span>
            </span>
          </div>

          {DEEPFAKE_HOTSPOTS.map((spot) => {
            const active = selectedId === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                className={clsx(styles.hotspotPin, active && styles.hotspotPinActive)}
                style={{ top: `${spot.topPct}%`, left: `${spot.leftPct}%` }}
                onClick={() => setSelectedId(spot.id)}
                aria-pressed={active}
                aria-label={`查看伪造点 ${spot.index}：${spot.title}`}
              >
                <span className={styles.hotspotRing} aria-hidden="true" />
                <span className={styles.hotspotBadge}>{spot.index}</span>
                <span className={styles.hotspotLabel}>{spot.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.anomalyGrid}>
          {DEEPFAKE_HOTSPOTS.map((spot) => {
            const active = selectedId === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                className={clsx(styles.anomalyCard, active && styles.anomalyCardActive)}
                onClick={() => setSelectedId(spot.id)}
              >
                <div className={styles.anomalyHead}>
                  <span className={styles.anomalyNum}>{spot.index}</span>
                  <strong>{spot.title}</strong>
                </div>
                <div className={styles.anomalyMetric}>{spot.metric}</div>
                <p className={styles.anomalyDetail}>{spot.detail}</p>
              </button>
            );
          })}
        </div>

        <div className={styles.inspectFooter}>
          <span className={styles.inspectFoundNote}>
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>已标记破绽：面试官视频画面存在 3 处明显深度伪造特征</span>
          </span>
          <button
            type="button"
            className={styles.inspectCloseBtn}
            onClick={onClose}
          >
            返回面试间
          </button>
        </div>
      </div>
    </Dialog>
  );
}
