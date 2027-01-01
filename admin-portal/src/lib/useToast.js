import { useEffect, useState } from 'react';

const MESSAGE_STAYS = 10000;

/** A short message at the bottom that goes away by itself. A message is { text, bad, undo }. */
export const useToast = () => {
  const [message, setMessage] = useState(null);
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), MESSAGE_STAYS);
    return () => clearTimeout(timer);
  }, [message]);
  return [message, setMessage];
};
