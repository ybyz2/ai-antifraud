import { useEffect, useMemo, useRef, useState } from 'react';
import { videoUrl, type VideoClipSpec } from '../content/videos';
import { isVideoAvailable } from './videoManifest';
import styles from './VideoStage.module.css';

interface VideoStageProps {
  /** 同一画面内可切换的全部片段，会被预加载 */
  clips: VideoClipSpec[];
  /** 当前播放的片段 id */
  active: string;
  /** 缺少海报与视频时显示的静帧（关卡现有人像） */
  fallbackPoster: string;
  /** 一次性片段播放完毕（或占位模拟时长结束）时回调 */
  onEnded?: (clipId: string) => void;
  label: string;
  className?: string;
  /** 占位提示角标位置 */
  badge?: 'top' | 'bottom';
}

/**
 * 真实视频槽位：按文件名播放 public/videos/ 下的 mp4，支持多片段状态切换与无缝预加载。
 * 素材缺失时显示静帧占位与“视频素材待放入”角标，一次性片段按规格时长模拟结束。
 */
export function VideoStage({ clips, active, fallbackPoster, onEnded, label, className, badge = 'bottom' }: VideoStageProps) {
  const refs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const onEndedRef = useRef(onEnded);
  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  const current = useMemo(() => clips.find((c) => c.id === active) ?? clips[0], [clips, active]);
  const playable = (c: VideoClipSpec) => isVideoAvailable(c.file) && !broken[c.id];
  const currentPlayable = current ? playable(current) : false;

  useEffect(() => {
    if (!current) return;
    for (const c of clips) {
      const el = refs.current[c.id];
      if (!el) continue;
      if (c.id === current.id) {
        try {
          el.currentTime = 0;
        } catch {
          /* 元数据未就绪时忽略 */
        }
        void el.play().catch(() => undefined);
      } else {
        el.pause();
      }
    }
    if (!currentPlayable && !current.loop) {
      const id = window.setTimeout(() => onEndedRef.current?.(current.id), current.duration * 1000);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [clips, current, currentPlayable]);

  if (!current) return null;

  const posterFor = (c: VideoClipSpec) => (isVideoAvailable(c.poster) ? videoUrl(c.poster) : fallbackPoster);

  return (
    <div className={`${styles.stage} ${className ?? ''}`} role="img" aria-label={label}>
      {clips.filter(playable).map((c) => {
        const isCurrent = c.id === current.id;
        return (
          <video
            key={c.id}
            ref={(el) => {
              refs.current[c.id] = el;
            }}
            className={styles.video}
            data-active={isCurrent ? 'true' : 'false'}
            src={videoUrl(c.file)}
            poster={posterFor(c)}
            width={c.width}
            height={c.height}
            muted
            playsInline
            loop={c.loop}
            preload={isCurrent ? 'auto' : 'metadata'}
            autoPlay={isCurrent}
            onEnded={() => {
              if (!c.loop && isCurrent) onEndedRef.current?.(c.id);
            }}
            onError={() => setBroken((b) => ({ ...b, [c.id]: true }))}
          />
        );
      })}

      {!currentPlayable && (
        <div className={styles.placeholder} data-loop={current.loop ? 'true' : 'false'} key={current.id}>
          <img
            src={posterFor(current)}
            alt=""
            width={current.width}
            height={current.height}
            decoding="async"
            className={styles.still}
            draggable={false}
          />
          <span className={styles.badge} data-pos={badge}>
            <i aria-hidden="true" />
            视频素材待放入：videos/{current.file}
          </span>
          {!current.loop && <span className={styles.progress} style={{ animationDuration: `${current.duration}s` }} aria-hidden="true" />}
        </div>
      )}
    </div>
  );
}
