import { useState } from 'react';
import {
  Heart,
  Bookmark,
  MessageCircle,
  BadgeCheck,
  Flame,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import clsx from 'clsx';
import { FEED_COMMENTS, MEDIA_BASE, RECRUITER } from './script';
import styles from './Level.module.css';

interface FeedPostViewProps {
  onStartChat: () => void;
  onInteractSfx?: () => void;
}

export function FeedPostView({ onStartChat, onInteractSfx }: FeedPostViewProps) {
  const [followed, setFollowed] = useState(false);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});

  const toggleCommentLike = (id: string) => {
    setLikedComments((prev) => ({ ...prev, [id]: !prev[id] }));
    onInteractSfx?.();
  };

  return (
    <div className={styles.feedShell}>
      <header className={styles.feedTopBar}>
        <div className={styles.feedAuthorRow}>
          <img
            src={RECRUITER.avatar}
            alt={RECRUITER.name}
            className={styles.feedAvatar}
          />
          <div className={styles.feedAuthorMeta}>
            <div className={styles.feedAuthorName}>
              <span>{RECRUITER.name}</span>
              <BadgeCheck size={14} className={styles.feedVerifyIcon} aria-hidden="true" />
            </div>
            <div className={styles.feedAuthorSub}>
              {RECRUITER.badge} · IP属地 {RECRUITER.ipLocation}
            </div>
          </div>
        </div>
        <button
          type="button"
          className={clsx(styles.followBtn, followed && styles.followBtnActive)}
          onClick={() => {
            setFollowed((v) => !v);
            onInteractSfx?.();
          }}
        >
          {followed ? '已关注' : '+ 关注'}
        </button>
      </header>

      <div className={styles.feedScroll}>
        <div className={styles.coverWrap}>
          <img
            src={`${MEDIA_BASE}/post-cover.webp`}
            alt="学生党居家用电脑做 AI 视频剪辑"
            className={styles.coverImg}
          />
          <span className={styles.coverBadge}>
            <Flame size={12} aria-hidden="true" />
            校园热招 · 日结
          </span>
          <span className={styles.coverPager}>1 / 3</span>
        </div>

        <article className={styles.postBody}>
          <h1 className={styles.postTitle}>
            学生党在家 AI 剪辑 日结300+｜不压单 不收费✅
          </h1>
          <p className={styles.postPara}>
            零基础也能上手！工作室提供全套 AI 口播脚本与快剪模板，每天利用课余 1~2 小时拼 2~3 条短视频，单条结算 ¥60~300，做完当天微信立结不拖欠。
          </p>
          <p className={styles.postPara}>
            正规注册工作室直招，<strong>不压工资、不提前收费</strong>，今天品牌方新单名额只剩最后 5 个，戳下方「私信咨询」直接安排首单试做领佣金👇
          </p>
          <div className={styles.postTags}>
            <span>#大学生兼职</span>
            <span>#AI剪辑</span>
            <span>#日结副业</span>
            <span>#宿舍可做</span>
          </div>
          <div className={styles.postMetaLine}>
            <span>发布于 今天 14:48</span>
            <span>浏览 1.8万</span>
          </div>
        </article>

        <section className={styles.commentsSection} aria-label="评论区">
          <div className={styles.commentsHeader}>
            <span>热门评论 ({FEED_COMMENTS.length + 89})</span>
            <span className={styles.commentsTag}>
              <Sparkles size={11} aria-hidden="true" />
              按热度排序
            </span>
          </div>

          <div className={styles.commentList}>
            {FEED_COMMENTS.map((c) => {
              const isLiked = Boolean(likedComments[c.id]);
              return (
                <div key={c.id} className={styles.commentItem}>
                  <span
                    className={styles.commentAvatar}
                    style={{ background: c.avatarColor }}
                    aria-hidden="true"
                  >
                    {c.initial}
                  </span>
                  <div className={styles.commentBody}>
                    <div className={styles.commentTopRow}>
                      <span className={styles.commentAuthor}>{c.author}</span>
                      <button
                        type="button"
                        className={clsx(styles.commentLikeBtn, isLiked && styles.commentLikeActive)}
                        onClick={() => toggleCommentLike(c.id)}
                        aria-label={`点赞 ${c.author} 的评论`}
                      >
                        <ThumbsUp size={12} aria-hidden="true" />
                        <span>{c.likes + (isLiked ? 1 : 0)}</span>
                      </button>
                    </div>
                    <p className={styles.commentText}>{c.text}</p>
                    <div className={styles.commentTime}>
                      {c.time} · {c.location}
                    </div>
                    {c.authorReply && (
                      <div className={styles.authorReplyBox}>
                        <span className={styles.authorTag}>作者回复</span>
                        <span>{c.authorReply}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <footer className={styles.feedFooter}>
        <div className={styles.feedFooterIcons}>
          <button
            type="button"
            className={clsx(styles.feedIconAction, liked && styles.feedIconLiked)}
            onClick={() => {
              setLiked((v) => !v);
              onInteractSfx?.();
            }}
            aria-label="点赞帖子"
          >
            <Heart size={18} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{liked ? 1249 : 1248}</span>
          </button>
          <button
            type="button"
            className={clsx(styles.feedIconAction, saved && styles.feedIconSaved)}
            onClick={() => {
              setSaved((v) => !v);
              onInteractSfx?.();
            }}
            aria-label="收藏帖子"
          >
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{saved ? 865 : 864}</span>
          </button>
        </div>

        <button type="button" className={styles.feedCtaBtn} onClick={onStartChat}>
          <MessageCircle size={17} aria-hidden="true" />
          <span>私信咨询</span>
          <span className={styles.onlineDot} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
