import { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#$%&*';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className = '' }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(text);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [text]);

  const handleMouseEnter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (timerRef.current) window.clearInterval(timerRef.current);

    let frame = 0;
    const totalFrames = 6; // ~150ms total at 25ms interval
    timerRef.current = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        setDisplay(text);
        if (timerRef.current) window.clearInterval(timerRef.current);
        return;
      }

      const progress = frame / totalFrames;
      const scrambled = text
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx / text.length < progress) return char;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(scrambled);
    }, 25);
  };

  return (
    <span onMouseEnter={handleMouseEnter} className={className}>
      {display}
    </span>
  );
}
