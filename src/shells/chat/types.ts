import type { ReactNode } from 'react';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  isSelf?: boolean;
  kind: 'text' | 'system' | 'voice' | 'custom';
  text?: string;
  voiceSrc?: string;
  voiceDuration?: number;
  voiceTranscript?: string;
  custom?: ReactNode;
}

export interface ScriptStep {
  id: string;
  delayMs: number;
  typingLabel?: string;
  typingMs?: number;
  waitForSignal?: string;
  message: ChatMessage;
}

export interface QuickReply {
  id: string;
  label: string;
  tone?: 'default' | 'primary' | 'danger';
}
