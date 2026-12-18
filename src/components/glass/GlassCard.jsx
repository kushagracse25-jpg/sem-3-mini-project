import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function GlassCard({
  children,
  className = '',
  tilt = true,
  lens = false,
  hoverLift = true,
  delay = 0,
  onClick,
  ...props
}) {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [tiltState, setTiltState] = useState({ rotateX: 0, rotateY: 0, mx: 50, my: 50, hovered: false });

  const handlePointerMove = (e) => {
    if (prefersReduced || !tilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 7;
    const rotateX = (0.5 - py) * 7;
    setTiltState({
      rotateX,
      rotateY,
      mx: px * 100,
      my: py * 100,
      hovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTiltState({ rotateX: 0, rotateY: 0, mx: 50, my: 50, hovered: false });
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97, filter: 'blur(20px)' }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: 'spring',
        stiffness: 240,
        damping: 24,
        delay,
      }}
      animate={
        prefersReduced || !tilt
          ? undefined
          : {
              rotateX: tiltState.rotateX,
              rotateY: tiltState.rotateY,
              y: tiltState.hovered && hoverLift ? -4 : 0,
            }
      }
      style={tilt ? { transformPerspective: 1000 } : undefined}
      className={`liquid-glass glass-sheen rounded-[28px] overflow-visible transition-shadow duration-300 ${
        lens ? 'liquid-lens-edge' : ''
      } ${
        tiltState.hovered
          ? 'shadow-[0_24px_60px_rgba(255,106,26,0.2),inset_0_1px_0_rgba(255,255,255,0.45)]'
          : ''
      } ${className}`}
      {...props}
    >
      {/* Clipped light sheen sweep layer so parent card remains overflow-visible */}
      <span className="glass-sheen-layer" aria-hidden="true" />

      {/* Internal cursor spotlight glow */}
      {!prefersReduced && tilt && tiltState.hovered && (
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            background: `radial-gradient(280px circle at ${tiltState.mx}% ${tiltState.my}%, rgba(255, 138, 61, 0.16), transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
