import { useState } from 'react';
import { ShieldAlert, QrCode, LogOut, CheckCircle2 } from 'lucide-react';
import type { LevelProps } from '../../core/levels/types';
import { Clue } from '../../core/clues/Clue';
import { PhoneFrame } from '../../shells/phone/PhoneFrame';
import {
  ChatView,
  ContactProfileView,
  GroupMembersView,
  ImageLightbox,
  VoiceCallOverlay,
  useScriptedConversation,
  type ChatContact,
  type ChatMessage,
  type QuickReplyOption,
} from '../../shells/chat';
import {
  CONTACTS,
  GROUP_MEMBERS,
  INITIAL_MESSAGES,
  MEDIA_BASE,
  SCRIPT_STEPS,
  TEACHER_CALL_TRANSCRIPT,
} from './script';
import { NoticeDocument } from './NoticeDocument';
import { ShillReceiptCard } from './ShillReceiptCard';
import styles from './Level.module.css';

type Screen = 'group' | 'members' | 'profile' | 'dm-fake';

export default function Level1ClassGroup({ api }: LevelProps) {
  const [screen, setScreen] = useState<Screen>('group');
  const [selectedContact, setSelectedContact] = useState<ChatContact | null>(null);
  const [returnScreen, setReturnScreen] = useState<'group' | 'members'>('group');
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [paySheetOpen, setPaySheetOpen] = useState(false);
  const [voiceCallOpen, setVoiceCallOpen] = useState(false);
  const [callConnected, setCallConnected] = useState(false);
  const [teacherVerified, setTeacherVerified] = useState(false);
  const [warningSent, setWarningSent] = useState(false);

  const [dmMessages, setDmMessages] = useState<ChatMessage[]>([
    {
      id: 'dm-sys',
      senderId: 'system',
      kind: 'system',
      text: '你们还不是好友，对方通过群聊与你发起临时会话',
    },
  ]);
  const [dmTyping, setDmTyping] = useState<string | null>(null);

  const { messages, typingLabel, appendMessage } = useScriptedConversation({
    initialMessages: INITIAL_MESSAGES,
    steps: SCRIPT_STEPS,
    onMessage: (msg) => {
      if (msg.senderId === 'teacher-fake' || msg.senderId === 'lin-xiao') {
        api.sfx.notify();
      }
    },
  });

  const openProfile = (contactId: string, from: 'group' | 'members') => {
    const c = CONTACTS[contactId];
    if (!c) return;
    setSelectedContact(c);
    setReturnScreen(from);
    setScreen('profile');
  };

  const handleStartVoiceCall = (contact: ChatContact) => {
    if (contact.id === 'teacher-fake') {
      setScreen('dm-fake');
      setDmMessages((prev) => [
        ...prev,
        {
          id: `dm-reject-${Date.now()}`,
          senderId: 'teacher-fake',
          senderName: contact.name,
          senderAvatar: contact.avatar,
          kind: 'text',
          text: '我在教务处开会不方便接语音，赶紧扫码缴完把截图发群里就行！',
        },
      ]);
      api.sfx.notify();
      return;
    }

    if (contact.id === 'teacher-real') {
      setVoiceCallOpen(true);
      setCallConnected(false);
      api.sfx.ringtoneStart();
      window.setTimeout(() => {
        api.sfx.ringtoneStop();
        setCallConnected(true);
        setTeacherVerified(true);
        api.audio.playVoice(`${MEDIA_BASE}/l1-teacher-call.mp3`);
      }, 1100);
    }
  };

  const handleHangupCall = () => {
    api.sfx.ringtoneStop();
    api.audio.stopVoice();
    setVoiceCallOpen(false);
    setCallConnected(false);
    setScreen('group');
  };

  const handleDmQuickReply = (opt: QuickReplyOption) => {
    const userMsg: ChatMessage = {
      id: `dm-u-${Date.now()}`,
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: opt.label,
    };
    setDmMessages((prev) => [...prev, userMsg]);
    setDmTyping('王老师正在输入…');

    window.setTimeout(() => {
      setDmTyping(null);
      api.sfx.notify();
      const reply =
        opt.id === 'ask-qr'
          ? '学校财务码今晚系统维护，先由教务代收统一汇过去，别耽误了自己成绩评定！'
          : '不能等明天，系统 22:00 就锁了，其他同学都扫完了，你抓紧转一下。';
      setDmMessages((prev) => [
        ...prev,
        {
          id: `dm-r-${Date.now()}`,
          senderId: 'teacher-fake',
          senderName: CONTACTS['teacher-fake'].name,
          senderAvatar: CONTACTS['teacher-fake'].avatar,
          kind: 'text',
          text: reply,
        },
      ]);
    }, 650);
  };

  const handleGroupQuickReply = (opt: QuickReplyOption) => {
    if (opt.id === 'warn-class' && !warningSent) {
      setWarningSent(true);
      appendMessage({
        id: 'self-warn',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: opt.label,
      });
      api.sfx.pop();

      window.setTimeout(() => {
        appendMessage({
          id: 'm-monitor-resp',
          senderId: 'monitor',
          senderName: CONTACTS.monitor.name,
          senderAvatar: CONTACTS.monitor.avatar,
          kind: 'text',
          text: '收到！我马上把假号和那几个刚进群的踢出去，大家千万别扫！',
        });
        api.sfx.notify();
      }, 750);

      window.setTimeout(() => {
        api.finish('verified');
      }, 1850);
    }
  };

  const groupQuickReplies: QuickReplyOption[] =
    teacherVerified && !warningSent
      ? [
          {
            id: 'warn-class',
            label: '⚠️ 提醒大家：这是冒充老师的诈骗，老师本人已确认没有收费，请勿扫码！',
            variant: 'primary',
          },
        ]
      : [];

  return (
    <PhoneFrame time="21:06" statusBarTheme={voiceCallOpen ? 'dark' : 'light'}>
      {screen === 'group' && (
        <ChatView
          title="计科2401班级群"
          subtitle="48人"
          showSenderNames
          messages={messages}
          typingLabel={typingLabel}
          quickReplies={groupQuickReplies}
          onMoreClick={() => setScreen('members')}
          onSenderClick={(senderId) => openProfile(senderId, 'group')}
          onQuickReply={handleGroupQuickReply}
          renderMessageBody={(msg, defaultNode) => {
            if (msg.id === 'm-notice') {
              return <NoticeDocument compact onOpenFull={() => setNoticeOpen(true)} />;
            }
            if (msg.id === 'm-shill-receipt') {
              return <ShillReceiptCard />;
            }
            if (msg.id === 'm-urgency') {
              return <Clue id="urgency">{defaultNode}</Clue>;
            }
            return defaultNode;
          }}
        />
      )}

      {screen === 'members' && (
        <GroupMembersView
          groupName="计科2401班级群"
          memberCount={48}
          members={GROUP_MEMBERS}
          onBack={() => setScreen('group')}
          onSelectMember={(c) => openProfile(c.id, 'members')}
          renderMemberCard={(member, defaultCard) => {
            if (member.id === 'teacher-fake' || member.id === 'teacher-real') {
              return <Clue id="dup-name" passive>{defaultCard}</Clue>;
            }
            return defaultCard;
          }}
          footerActions={
            <button
              type="button"
              className={styles.leaveGroupBtn}
              onClick={() => api.finish('ignored')}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>不理会，退出群聊</span>
            </button>
          }
        />
      )}

      {screen === 'profile' && selectedContact && (
        <ContactProfileView
          contact={selectedContact}
          onBack={() => setScreen(returnScreen)}
          onMessage={
            selectedContact.id === 'teacher-fake'
              ? () => setScreen('dm-fake')
              : undefined
          }
          onVoiceCall={
            selectedContact.id === 'teacher-real' || selectedContact.id === 'teacher-fake'
              ? () => handleStartVoiceCall(selectedContact)
              : undefined
          }
          renderSourceField={(defaultNode) => {
            if (selectedContact.id === 'teacher-fake') {
              return <Clue id="profile">{defaultNode}</Clue>;
            }
            if (selectedContact.id === 'shill-liu') {
              return <Clue id="shill">{defaultNode}</Clue>;
            }
            return defaultNode;
          }}
          renderMomentsField={(defaultNode) =>
            selectedContact.id === 'teacher-fake' ? (
              <Clue id="profile">{defaultNode}</Clue>
            ) : (
              defaultNode
            )
          }
        />
      )}

      {screen === 'dm-fake' && (
        <ChatView
          title="王老师"
          subtitle="临时会话 · 非好友"
          messages={dmMessages}
          typingLabel={dmTyping}
          onBack={() => setScreen('group')}
          onSenderClick={(id) => openProfile(id, 'group')}
          quickReplies={[
            { id: 'ask-qr', label: '老师，学校怎么用个人收款码？' },
            { id: 'ask-tomorrow', label: '可以明天课上当面核实再交吗？' },
          ]}
          onQuickReply={handleDmQuickReply}
        />
      )}

      <ImageLightbox
        open={noticeOpen}
        onClose={() => {
          setNoticeOpen(false);
          setPaySheetOpen(false);
        }}
        title="学院缴费通知原图"
        footer={
          <button
            type="button"
            className={styles.scanQrBtn}
            onClick={() => setPaySheetOpen(true)}
          >
            <QrCode size={16} aria-hidden="true" />
            <span>识别图中二维码</span>
          </button>
        }
      >
        <NoticeDocument />
      </ImageLightbox>

      {paySheetOpen && (
        <div className={styles.payBackdrop} role="dialog" aria-label="确认付款">
          <div className={styles.paySheet}>
            <div className={styles.payTitle}>付款给个人用户</div>
            <div className={styles.payPayee}>
              <ShieldAlert size={14} aria-hidden="true" />
              <span>收款方：*辉（非企业/校园对公账户）</span>
            </div>
            <div className={styles.payAmount}>¥ 268.00</div>
            <div className={styles.payBtns}>
              <button
                type="button"
                className={styles.payCancel}
                onClick={() => setPaySheetOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.payConfirm}
                onClick={() => api.finish('paid')}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>确认支付</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <VoiceCallOverlay
        open={voiceCallOpen}
        name="王老师（好友）"
        avatar={CONTACTS['teacher-real'].avatar}
        statusText="正在呼叫真王老师…"
        connected={callConnected}
        subtitle={callConnected ? TEACHER_CALL_TRANSCRIPT : undefined}
        onHangup={handleHangupCall}
      />
    </PhoneFrame>
  );
}
