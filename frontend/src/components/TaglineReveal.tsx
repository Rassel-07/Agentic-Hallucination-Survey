'use client';

import React, { useEffect, useRef, useState } from 'react';

const LINES = [
  'Every claim checked against real records',
  'before a single word reaches your guest',
];

const ALL_WORDS = LINES.flatMap((line, lineIdx) =>
  line.split(' ').map((word, wordIdx, arr) => ({
    word,
    isLineEnd: wordIdx === arr.length - 1,
    lineIdx,
  }))
);

export default function TaglineReveal() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [litCount, setLitCount] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.setTimeout(() => setLitCount(ALL_WORDS.length), 0);
      return () => window.clearTimeout(id);
    }

    const timerIds: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          ALL_WORDS.forEach((_, idx) => {
            const id = window.setTimeout(() => {
              setLitCount((prev) => Math.max(prev, idx + 1));
            }, idx * 75);
            timerIds.push(id);
          });
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timerIds.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Core promise"
      style={{ padding: 'var(--s-800) 0 var(--s-500)' }}
    >
      <div style={{ maxWidth: 680 }}>
        <p className="heading-3">
          {ALL_WORDS.map((item, idx) => (
            <React.Fragment key={`${item.lineIdx}-${idx}`}>
              <span className={`tagline-word ${idx < litCount ? 'lit' : ''}`}>
                {item.word}
              </span>
              {item.isLineEnd && item.lineIdx < LINES.length - 1 ? <br /> : null}
            </React.Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
