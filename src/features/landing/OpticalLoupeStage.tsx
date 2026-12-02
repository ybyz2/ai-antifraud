import { memo, useEffect, useRef, useState } from 'react';
import { QrCode, ShieldCheck, ShieldAlert, TrendingUp, Video, FileCode2, ScanFace } from 'lucide-react';
import { fun } from '../../core/fun/store';
import { useTimers } from '../../core/hooks/useTimers';
import styles from './OpticalLoupeStage.module.css';

const BASE_RADIUS = 108;
const EXPAND_RADIUS = 182;

/** 隔离每秒跳动的收益数字，避免每秒触发整个光学透视台双层 8 张卡片的 React 重渲染 */
function LiveIncomeTicker() {
  const [ticker, setTicker] = useState(42.18);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setTicker((v) => +(v + 0.03).toFixed(2));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span>¥ {ticker.toFixed(2)}</span>;
}

const ArtifactGrid = memo(function ArtifactGrid({ xray }: { xray: boolean }) {
  return (
    <div className={styles.grid} data-xray={xray ? 'true' : 'false'}>
      <div className={`${styles.card} ${styles.cardNotice}`}>
        {!xray ? (
          <div className={styles.noticeBody}>
            <div className={styles.noticeHeader}>
              <span>补交实验教材费</span>
              <span className={styles.inlineMeta}>21:06</span>
            </div>
            <div className={styles.noticeRow}>
              <div className={styles.qrBox}>
                <QrCode size={28} strokeWidth={1.6} />
              </div>
              <div className={styles.noticeMetaCol}>
                <div className={styles.noticeAmount}>¥ 268.00</div>
                <div className={styles.noticeSub}>王老师 今晚 22:00 前</div>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.xrayBody}>
            <div className={styles.xrayHead}>
              <span className={styles.xrayStamp}>冒充重名</span>
              <span className={styles.inlineMeta}>21:06</span>
            </div>
            <div className={styles.xrayLine}>群内两个“王老师”</div>
            <div className={styles.xrayMono}>收款：*辉（个人）</div>
          </div>
        )}
      </div>

      <div className={`${styles.card} ${styles.cardSilverfox}`}>
        {!xray ? (
          <div className={styles.fileBody}>
            <div className={styles.fileRow}>
              <div className={styles.fileTitleGroup}>
                <ShieldCheck size={16} className={styles.okIcon} />
                <span className={styles.fileName}>Lingxi_Desktop.msi</span>
              </div>
              <span className={styles.inlineMeta}>128.4 MB</span>
            </div>
            <div className={styles.fileMeta}>HTTPS 安全连接</div>
            <div className={styles.fileNote}>Windows 64-bit 官方版</div>
          </div>
        ) : (
          <div className={styles.xrayBody}>
            <div className={styles.xrayHead}>
              <div className={styles.xrayRow}>
                <FileCode2 size={14} />
                <span>1:1 仿冒官网</span>
              </div>
              <span className={styles.xrayStamp}>银狐木马</span>
            </div>
            <div className={styles.xrayMono}>cdn-lingxi-nw.hl.cn</div>
            <div className={styles.xrayMono}>ipc_core.dll 空闲劫持</div>
          </div>
        )}
      </div>

      <div className={`${styles.card} ${styles.cardHost}`}>
        {!xray ? (
          <div className={styles.hostBody}>
            <div className={styles.hostHead}>
              <span className={styles.hostLabel}>今日 Token 收益</span>
              <span className={styles.liveBadge}>LIVE</span>
            </div>
            <div className={styles.hostNum}>
              <LiveIncomeTicker />
              <TrendingUp size={16} />
            </div>
            <div className={styles.hostSub}>¥2,780 插电回本</div>
          </div>
        ) : (
          <div className={styles.xrayBody}>
            <div className={styles.xrayHead}>
              <span className={styles.xrayStamp}>虚假收益</span>
              <span className={styles.liveBadge}>LIVE</span>
            </div>
            <div className={styles.xrayMono}>首月限提 ¥120，续提 ¥6,980</div>
            <div className={styles.xrayLine}>白牌旧办公机，拆封不退换</div>
          </div>
        )}
      </div>

      <div className={`${styles.card} ${styles.cardCall}`}>
        <div className={styles.callThumbWrap}>
          <img
            src="./media/l7-deepfake-call/dad-portrait.webp"
            alt=""
            width={96}
            height={128}
            decoding="async"
            className={styles.callThumb}
          />
          {xray && (
            <div className={styles.faceScanBox}>
              <ScanFace size={24} strokeWidth={1.5} />
            </div>
          )}
        </div>
        <div className={styles.callInfo}>
          {!xray ? (
            <>
              <div className={styles.callHead}>
                <span className={styles.callName}>爸爸</span>
                <Video size={13} className={styles.callIcon} />
              </div>
              <div className={styles.callSub}>“先转住院押金”</div>
              <div className={styles.callFoot}>
                <i className={styles.callLiveDot} aria-hidden="true" />
                <span>视频通话 00:12</span>
              </div>
            </>
          ) : (
            <div className={styles.xrayBody}>
              <div className={styles.xrayHead}>
                <div className={styles.xrayRow}>
                  <ShieldAlert size={14} />
                  <span>AI 实时换脸</span>
                </div>
                <Video size={13} className={styles.callIcon} />
              </div>
              <div className={styles.xrayLine}>面部轮廓边缘异常</div>
              <div className={styles.xrayMono}>侧脸撕裂</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export function OpticalLoupeStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const readRef = useRef<HTMLSpanElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const targetRef = useRef({ x: 52, y: 46, r: BASE_RADIUS });
  const currentRef = useRef({ x: 52, y: 46, r: BASE_RADIUS });
  const pointerActiveRef = useRef(false);
  const pressingRef = useRef(false);
  const { schedule, cancel } = useTimers();

  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--lx', '52%');
    el.style.setProperty('--ly', '46%');
    el.style.setProperty('--lr', `${BASE_RADIUS}px`);

    let raf = 0;
    let inViewport = true;
    const start = performance.now();

    const loop = (now: number) => {
      if (!inViewport || document.hidden) {
        raf = 0;
        return;
      }
      if (!pointerActiveRef.current) {
        const t = (now - start) / 1000;
        targetRef.current.x = 50 + Math.sin(t * 0.48) * 26;
        targetRef.current.y = 50 + Math.sin(t * 0.84) * 20;
      }
      targetRef.current.r = pressingRef.current ? EXPAND_RADIUS : BASE_RADIUS;

      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.15;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.15;
      currentRef.current.r += (targetRef.current.r - currentRef.current.r) * 0.16;

      el.style.setProperty('--lx', `${currentRef.current.x.toFixed(2)}%`);
      el.style.setProperty('--ly', `${currentRef.current.y.toFixed(2)}%`);
      el.style.setProperty('--lr', `${currentRef.current.r.toFixed(1)}px`);

      if (readRef.current) {
        const rx = currentRef.current.x.toFixed(1).padStart(4, '0');
        const ry = currentRef.current.y.toFixed(1).padStart(4, '0');
        const dia = Math.round(currentRef.current.r * 2);
        readRef.current.textContent = `X ${rx}  Y ${ry}  Ø ${dia}`;
      }

      raf = window.requestAnimationFrame(loop);
    };

    const ensureLoop = () => {
      if (!raf && inViewport && !document.hidden) {
        raf = window.requestAnimationFrame(loop);
      }
    };

    const invalidateRect = () => {
      rectRef.current = null;
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries.some((e) => e.isIntersecting);
              if (inViewport) ensureLoop();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(el);

    const onVis = () => {
      if (!document.hidden) ensureLoop();
    };

    ensureLoop();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('scroll', invalidateRect);
    };
  }, []);

  const updatePoint = (clientX: number, clientY: number) => {
    const rect = rectRef.current ?? stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    rectRef.current = rect;
    pointerActiveRef.current = true;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    targetRef.current.x = Math.max(7, Math.min(93, x));
    targetRef.current.y = Math.max(9, Math.min(91, y));
  };

  const handlePointerEnter = () => {
    rectRef.current = stageRef.current?.getBoundingClientRect() ?? null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePoint(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    rectRef.current = stageRef.current?.getBoundingClientRect() ?? null;
    updatePoint(e.clientX, e.clientY);
    pressingRef.current = true;
    setExpanded(true);
    schedule(
      () => {
        if (pressingRef.current) fun.unlock('loupe');
      },
      650,
      'loupe-hold'
    );
  };

  const handlePointerUp = () => {
    cancel('loupe-hold');
    pressingRef.current = false;
    setExpanded(false);
  };

  const handlePointerLeave = () => {
    cancel('loupe-hold');
    pointerActiveRef.current = false;
    pressingRef.current = false;
    setExpanded(false);
  };

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-cursor="hide"
      data-expanded={expanded ? 'true' : 'false'}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      aria-label="表象与真相光学透视展台"
    >
      <div className={styles.gridLines} aria-hidden="true" />
      <div className={styles.telemetry} aria-hidden="true">
        <span className={styles.teleCoords}>
          <span className={styles.teleDot} />
          <span ref={readRef}>X 52.0  Y 46.0  Ø 216</span>
        </span>
        <span className={styles.teleHint}>
          <i className={styles.hintRule} />
          <span className={styles.hintText}>按住扩镜</span>
        </span>
      </div>
      <div className={styles.layerBase}>
        <ArtifactGrid xray={false} />
      </div>
      <div className={styles.layerXray} aria-hidden="true">
        <ArtifactGrid xray />
      </div>
      <div className={styles.loupeRing} aria-hidden="true">
        <span className={styles.loupeDial} />
        <span className={styles.reticleH} />
        <span className={styles.reticleV} />
      </div>
    </div>
  );
}
