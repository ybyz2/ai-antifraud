import { ShieldCheck, ZoomIn } from 'lucide-react';
import { Clue } from '../../core/clues/Clue';
import { FAKE_CREDIT_CODE, STUDIO_NAME } from './script';
import styles from './Level.module.css';

interface BusinessLicenseDocProps {
  compact?: boolean;
  onOpenFull?: () => void;
}

export function BusinessLicenseDoc({ compact = false, onOpenFull }: BusinessLicenseDocProps) {
  if (compact) {
    return (
      <button
        type="button"
        className={styles.licenseThumb}
        onClick={onOpenFull}
        aria-label="点击放大查看营业执照原图"
      >
        <div className={styles.licenseThumbBorder}>
          <div className={styles.licenseThumbHead}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>营业执照（副本）</span>
          </div>
          <div className={styles.licenseThumbName}>{STUDIO_NAME}</div>
          <div className={styles.licenseThumbCode}>代码：{FAKE_CREDIT_CODE}</div>
          <div className={styles.licenseThumbBottom}>
            <span className={styles.licenseMiniSeal} aria-hidden="true">
              ★
            </span>
            <span className={styles.thumbZoomHint}>
              <ZoomIn size={12} aria-hidden="true" />
              点击放大查验资质
            </span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <article className={styles.licenseSheet} aria-label="营业执照原图">
      <div className={styles.licenseInnerFrame}>
        <header className={styles.licenseHeader}>
          <div className={styles.licenseEmblem} aria-hidden="true">
            <span>★</span>
          </div>
          <h3 className={styles.licenseTitle}>营 业 执 照</h3>
          <div className={styles.licenseSub}>（副 本）</div>
        </header>

        <Clue id="license" className={styles.licenseCodeClue}>
          <div className={styles.licenseCodeRow}>
            <span className={styles.licenseCodeLabel}>统一社会信用代码</span>
            <span className={styles.licenseCodeValue}>{FAKE_CREDIT_CODE}</span>
          </div>
        </Clue>

        <dl className={styles.licenseGrid}>
          <div className={styles.licenseField}>
            <dt>名　　称</dt>
            <dd>
              <strong>{STUDIO_NAME}</strong>
            </dd>
          </div>
          <div className={styles.licenseField}>
            <dt>类　　型</dt>
            <dd>个人独资企业</dd>
          </div>
          <div className={styles.licenseField}>
            <dt>投资人</dt>
            <dd>陈志远</dd>
          </div>
          <div className={styles.licenseField}>
            <dt>成立日期</dt>
            <dd>2026年08月14日</dd>
          </div>
          <div className={styles.licenseField}>
            <dt>经营范围</dt>
            <dd>
              数字内容制作服务；短视频剪辑及后期制作；人工智能新媒体应用咨询；教育信息咨询（不含许可审批项目）。
            </dd>
          </div>
          <div className={styles.licenseField}>
            <dt>经营场所</dt>
            <dd>湖北省武汉市洪山区光谷创意大厦 B 座 1408 室</dd>
          </div>
        </dl>

        <footer className={styles.licenseFooter}>
          <div className={styles.licenseAuthority}>
            <div>登记机关</div>
            <div className={styles.licenseDate}>2026年08月14日</div>
          </div>

          <Clue id="license" className={styles.sealClueWrap}>
            <svg
              className={styles.forgedSealSvg}
              viewBox="0 0 140 140"
              role="img"
              aria-label="公章：星耀智创文化传谋工作室"
            >
              <defs>
                <path
                  id="l3-forged-seal-arc"
                  d="M 22,70 A 48,48 0 1,1 118,70"
                  fill="none"
                />
              </defs>
              <circle
                cx="70"
                cy="70"
                r="62"
                fill="none"
                stroke="#c81e1e"
                strokeWidth="3.5"
                strokeOpacity="0.82"
              />
              <circle
                cx="70"
                cy="70"
                r="57"
                fill="none"
                stroke="#c81e1e"
                strokeWidth="1"
                strokeOpacity="0.55"
              />
              <text
                fill="#c81e1e"
                fillOpacity="0.84"
                fontSize="12.5"
                fontWeight="700"
                letterSpacing="1.6"
              >
                <textPath href="#l3-forged-seal-arc" startOffset="50%" textAnchor="middle">
                  星耀智创文化传谋工作室
                </textPath>
              </text>
              <text
                x="70"
                y="82"
                textAnchor="middle"
                fill="#c81e1e"
                fillOpacity="0.82"
                fontSize="30"
              >
                ★
              </text>
              <text
                x="70"
                y="108"
                textAnchor="middle"
                fill="#c81e1e"
                fillOpacity="0.78"
                fontSize="10"
                fontWeight="700"
                letterSpacing="1"
              >
                合同专用章
              </text>
            </svg>
          </Clue>
        </footer>
      </div>
    </article>
  );
}
