import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatMessage, ScriptStep } from './types';

interface Options {
  initialMessages: ChatMessage[];
  steps: ScriptStep[];
  signals?: Record<string, boolean>;
  paused?: boolean;
  onMessage?: (msg: ChatMessage) => void;
}

export function useScriptedConversation({
  initialMessages,
  steps,
  signals = {},
  paused = false,
  onMessage,
}: Options) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [typingLabel, setTypingLabel] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const appendMessage = useCallback((msg: ChatMessage) => {
    setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
  }, []);

  const currentStep = steps[stepIndex];
  const waitSignalKey = currentStep?.waitForSignal;
  const signalReady = !waitSignalKey || Boolean(signals[waitSignalKey]);

  useEffect(() => {
    if (paused || !currentStep || !signalReady) return;

    let innerTimer: number | null = null;
    const outerTimer = window.setTimeout(() => {
      if (currentStep.typingLabel && currentStep.typingMs) {
        setTypingLabel(currentStep.typingLabel);
        innerTimer = window.setTimeout(() => {
          setTypingLabel(null);
          setMessages((prev) =>
            prev.some((m) => m.id === currentStep.message.id)
              ? prev
              : [...prev, currentStep.message]
          );
          onMessageRef.current?.(currentStep.message);
          setStepIndex((i) => i + 1);
        }, currentStep.typingMs);
      } else {
        setMessages((prev) =>
          prev.some((m) => m.id === currentStep.message.id)
            ? prev
            : [...prev, currentStep.message]
        );
        onMessageRef.current?.(currentStep.message);
        setStepIndex((i) => i + 1);
      }
    }, currentStep.delayMs);

    return () => {
      window.clearTimeout(outerTimer);
      if (innerTimer !== null) window.clearTimeout(innerTimer);
      setTypingLabel(null);
    };
  }, [currentStep, paused, signalReady]);

  return {
    messages,
    typingLabel,
    appendMessage,
    isComplete: stepIndex >= steps.length,
  };
}
