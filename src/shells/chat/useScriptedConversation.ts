import { useEffect, useRef, useState } from 'react';
import type { ChatMessage, ScriptStep } from './types';

interface UseScriptedConversationOptions {
  initialMessages: ChatMessage[];
  steps: ScriptStep[];
  signals?: Record<string, boolean>;
  onMessage?: (msg: ChatMessage) => void;
}

export function useScriptedConversation({
  initialMessages,
  steps,
  signals = {},
  onMessage,
}: UseScriptedConversationOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [nextIndex, setNextIndex] = useState(0);
  const [typingLabel, setTypingLabel] = useState<string | null>(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const currentStep = steps[nextIndex];
  const isBlocked = Boolean(
    currentStep?.waitForSignal && !signals[currentStep.waitForSignal]
  );

  useEffect(() => {
    if (!currentStep || isBlocked) return;

    const showTypingTimer = currentStep.typingSender
      ? window.setTimeout(() => {
          setTypingLabel(`${currentStep.typingSender}正在输入…`);
        }, Math.min(250, Math.floor(currentStep.delayMs * 0.25)))
      : null;

    const deliverTimer = window.setTimeout(() => {
      setTypingLabel(null);
      setMessages((prev) => {
        if (prev.some((m) => m.id === currentStep.message.id)) return prev;
        return [...prev, currentStep.message];
      });
      onMessageRef.current?.(currentStep.message);
      setNextIndex((i) => i + 1);
    }, currentStep.delayMs);

    return () => {
      if (showTypingTimer !== null) window.clearTimeout(showTypingTimer);
      window.clearTimeout(deliverTimer);
    };
  }, [currentStep, isBlocked]);

  const appendMessage = (msg: ChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  };

  return {
    messages,
    typingLabel: isBlocked ? null : typingLabel,
    appendMessage,
    isComplete: nextIndex >= steps.length,
  };
}
