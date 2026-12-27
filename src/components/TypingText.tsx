'use client';
import { useEffect, useState } from 'react';

const ROLES = ['Computer Science Student', 'Researcher', 'Software Developer', 'AI/ML Enthusiast'];

export default function TypingText() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(ROLES[0]); return;
    }
    let role = 0, char = 0, deleting = false, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = ROLES[role];
      char += deleting ? -1 : 1;
      setText(word.slice(0, char));
      let delay = deleting ? 40 : 75;
      if (!deleting && char === word.length) { delay = 1600; deleting = true; }
      else if (deleting && char === 0) { deleting = false; role = (role + 1) % ROLES.length; delay = 350; }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 300);
    return () => clearTimeout(timer);
  }, []);
  return (
    <span className="text-electric-500" aria-label={ROLES.join(', ')}>
      {text}<span className="animate-pulse" aria-hidden>|</span>
    </span>
  );
}
