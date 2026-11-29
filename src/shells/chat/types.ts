import type { ReactNode } from 'react';

export interface ChatContact {
  id: string;
  name: string;
  avatar: string;
  subtitle?: string;
  wechatId?: string;
  region?: string;
  source?: string;
  isFriend?: boolean;
  momentsNote?: string;
  momentsThumbs?: string[];
  roleLabel?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread?: number;
  pinned?: boolean;
  isGroup?: boolean;
  memberCount?: number;
}

export type ChatMessageKind =
  | 'text'
  | 'image'
  | 'voice'
  | 'transfer'
  | 'bank-card'
  | 'file'
  | 'system'
  | 'custom';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  isSelf?: boolean;
  kind: ChatMessageKind;
  text?: string;
  time?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageCaption?: string;
  voiceDuration?: number;
  voiceSrc?: string;
  voiceTranscript?: string;
  transferAmount?: string;
  transferTitle?: string;
  transferSub?: string;
  transferColor?: 'orange' | 'green';
  bankName?: string;
  bankCardNumber?: string;
  bankHolder?: string;
  fileName?: string;
  fileSize?: string;
  customContent?: ReactNode;
}

export interface ScriptStep {
  id: string;
  delayMs: number;
  typingSender?: string;
  message: ChatMessage;
  waitForSignal?: string;
  playNotify?: boolean;
}

export interface QuickReplyOption {
  id: string;
  label: string;
  variant?: 'default' | 'primary' | 'danger';
}
