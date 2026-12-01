import { useEffect, useRef, useState } from 'react';
import { QrCode, ShieldCheck, ShieldAlert, TrendingUp, Video, FileCode2, ScanFace } from 'lucide-react';
import { fun } from '../../core/fun/store';
import styles from './OpticalLoupeStage.module.css';

const BASE_RADIUS = 108;
const EXPAND_RADIUS = 182;

export function OpticalLoupeStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const readRef = useRef<HTMLSpanElement | null>(null);
  const targetRef = useRef({ x: 52, y: 46, r: BASE_RADIUS });
  const currentRef = useRef({ x: 52, y: 46, r: BASE_RADIUS });
  const userRadiusRef = useRef(BASE_RADIUS);
  const pointerActiveRef = useRef(false);
  const pressingRef = useRef(false);

  const [ticker, setTicker] = useState(42.18);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTicker((v) => +(v + 0.03).toFixed(2));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--lx', '52%');
    el.style.setProperty('--ly', '46%');
    el.style.setProperty('--lr', `${BASE_RADIUS}px`);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      if (!pointerActiveRef.current) {
        const t = (now - start) / 1000;
        targetRef.current.x = 50 + Math.sin(t * 0.48) * 26;
        targetRef.current.y = 50 + Math.sin(t * 0.84) * 20;
      }
      targetRef.current.r = pressingRef.current ? EXPAND_RADIUS : userRadiusRef.current;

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

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const updatePoint = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerActiveRef.current = true;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    targetRef.current.x = Math.max(7, Math.min(93, x));
    targetRef.current.y = Math.max(9, Math.min(91, y));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePoint(e.clientX, e.clientY);
  };

  const holdTimerRef = useRef(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePoint(e.clientX, e.clientY);
    pressingRef.current = true;
    setExpanded(true);
    window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      if (pressingRef.current) fun.unlock('loupe');
    }, 650);
  };

  const handlePointerUp = () => {
    pressingRef.current = false;
    setExpanded(false);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) updatePoint(t.clientX, t.clientY);
  };

  const handlePointerLeave = () => {
    pointerActiveRef.current = false;
    pressingRef.current = false;
    setExpanded(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!pointerActiveRef.current) return;
    userRadiusRef.current = Math.max(78, Math.min(182, userRadiusRef.current - e.deltaY * 0.14));
  };

  const renderArtifacts = (xray: boolean) => (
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
              <span>¥ {ticker.toFixed(2)}</span>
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

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-cursor="hide"
      data-expanded={expanded ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onTouchMove={handleTouchMove}
      onPointerLeave={handlePointerLeave}
      onWheel={handleWheel}
      aria-label="表象与真相光学透视展台"
    >
      <div className={styles.gridLines} aria-hidden="true" />
      <div className={styles.telemetry} aria-hidden="true">
        <span className={styles.teleDot} />
        <span ref={readRef}>X 52.0  Y 46.0  Ø 216</span>
        <span className={styles.teleHint}>按住扩镜</span>
      </div>
      <div className={styles.layerBase}>{renderArtifacts(false)}</div>
      <div className={styles.layerXray} aria-hidden="true">
        {renderArtifacts(true)}
      </div>
      <div className={styles.loupeRing} aria-hidden="true">
        <span className={styles.loupeDial} />
        <span className={styles.reticleH} />
        <span className={styles.reticleV} />
      </div>
    </div>
  );
}
