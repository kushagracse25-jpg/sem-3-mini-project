import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function LiquidBackground() {
  const prefersReduced = useReducedMotion();
  const [cursor, setCursor] = useState({ x: -500, y: -500 });

  useEffect(() => {
    if (prefersReduced) return;
    let rafId = null;
    const onMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        setCursor({ x: e.clientX, y: e.clientY });
        rafId = null;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  return (
    <>
      {/* Hidden SVG Filter Definition for Liquid-Lens Edge Refraction */}
      <svg className="fixed w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="liquid-glass-refraction" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Near-black base + Drifting Orange Gradient Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#0A0A0A] pointer-events-none" aria-hidden="true">
        <div
          className="blob-1 absolute -top-36 -left-32 w-[540px] h-[540px] rounded-full opacity-55 blur-[130px]"
          style={{
            background: 'radial-gradient(circle, #FF6A1A 0%, #E84A00 45%, transparent 75%)',
          }}
        />
        <div
          className="blob-2 absolute top-[28%] -right-40 w-[620px] h-[620px] rounded-full opacity-45 blur-[145px]"
          style={{
            background: 'radial-gradient(circle, #FF8A3D 0%, #7A2A10 55%, transparent 78%)',
          }}
        />
        <div
          className="blob-3 absolute -bottom-44 left-[24%] w-[580px] h-[580px] rounded-full opacity-40 blur-[150px]"
          style={{
            background: 'radial-gradient(circle, #E84A00 0%, #7A2A10 50%, transparent 78%)',
          }}
        />

        {/* Subtle noise grain texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.6) 0.5px, transparent 0.5px)',
            backgroundSize: '18px 18px',
          }}
        />

        {/* Ambient cursor spotlight */}
        {!prefersReduced && (
          <motion.div
            className="fixed top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none opacity-25 blur-[90px]"
            style={{
              background: 'radial-gradient(circle, rgba(255,106,26,0.55) 0%, transparent 70%)',
              transform: `translate3d(${cursor.x - 210}px, ${cursor.y - 210}px, 0)`,
            }}
          />
        )}
      </div>
    </>
  );
}
