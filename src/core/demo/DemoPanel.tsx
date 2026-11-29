import { useNavigate } from 'react-router';
import { getAllLevels } from '../levels/registry';
import { useProgressStore } from '../progress/store';
import { Dialog } from '../../ui/Dialog';
import { Button } from '../../ui/Button';
import styles from './DemoPanel.module.css';

interface DemoPanelProps {
  open: boolean;
  onClose: () => void;
}

export function DemoPanel({ open, onClose }: DemoPanelProps) {
  const navigate = useNavigate();
  const levels = getAllLevels();
  const unlockCasesForDemo = useProgressStore((s) => s.unlockCasesForDemo);
  const populateDemoResults = useProgressStore((s) => s.populateDemoResults);
  const resetAll = useProgressStore((s) => s.resetAll);

  return (
    <Dialog open={open} onClose={onClose} title="答辩快捷演示控制台">
      <div className={styles.wrap}>
        <section className={styles.section}>
          <div className={styles.label}>直达任意关卡</div>
          <div className={styles.grid}>
            {levels.map((level) => (
              <button
                key={level.id}
                type="button"
                className={styles.levelBtn}
                onClick={() => {
                  unlockCasesForDemo();
                  onClose();
                  navigate(`/play/${level.id}`);
                }}
              >
                <span className={styles.num}>{String(level.order).padStart(2, '0')}</span>
                <span className={styles.name}>{level.title}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.label}>状态与页面快捷操作</div>
          <div className={styles.actions}>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                populateDemoResults(levels);
                onClose();
                navigate('/result');
              }}
            >
              生成示例数据并看结算页
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                unlockCasesForDemo();
                onClose();
                navigate('/cases');
              }}
            >
              解锁并进入案例库
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                resetAll();
                onClose();
              }}
            >
              清空全部进度
            </Button>
          </div>
        </section>
      </div>
    </Dialog>
  );
}
