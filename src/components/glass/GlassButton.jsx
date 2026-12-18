import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function GlassButton({
  children,
  variant = 'glass', // 'primary' | 'glass' | 'success' | 'danger' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
  pulse = false,
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) {
  const btnRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState([]);

  const handleMove = (e) => {
    if (prefersReduced || disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.12;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.12;
    setMagnet({ x: dx, y: dy });
  };

  const handleLeave = () => {
    setMagnet({ x: 0, y: 0 });
  };

  const handleClick = (e) => {
    if (disabled) return;
    if (!prefersReduced && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setRipples((prev) => [
        ...prev,
        { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
      ]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    }
    onClick?.(e);
  };

  const variantClasses = {
    primary:
      'bg-gradient-to-r from-[#FF6A1A] via-[#FF7B30] to-[#E84A00] text-white border border-white/30 shadow-[0_12px_32px_rgba(255,106,26,0.42),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110',
    glass:
      'liquid-glass text-white hover:border-[#FF8A3D]/50 hover:shadow-[0_14px_36px_rgba(255,106,26,0.22),inset_0_1px_0_rgba(255,255,255,0.45)]',
    success:
      'bg-[#3DDC97]/20 text-[#3DDC97] border border-[#3DDC97]/40 backdrop-blur-xl hover:bg-[#3DDC97]/30',
    danger:
      'bg-[#FF5A5F]/20 text-[#FF5A5F] border border-[#FF5A5F]/40 backdrop-blur-xl hover:bg-[#FF5A5F]/30',
    ghost:
      'bg-white/5 text-white/85 border border-white/10 hover:bg-white/10 hover:text-white',
  };

  const sizeClasses = {
    sm: 'px-3.5 py-2 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3.5 text-sm sm:text-base gap-2.5',
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={handleClick}
      animate={prefersReduced ? undefined : { x: magnet.x, y: magnet.y }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      className={`relative overflow-hidden inline-flex items-center justify-center max-w-full font-semibold rounded-full transition-all duration-200 select-none ${
        variantClasses[variant] || variantClasses.glass
      } ${sizeClasses[size] || sizeClasses.md} ${pulse ? 'cta-glow-pulse' : ''} ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      {...props}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pointer-events-none absolute rounded-full bg-white/35 animate-ping"
          style={{
            width: 24,
            height: 24,
            left: r.x - 12,
            top: r.y - 12,
          }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap">{children}</span>
    </motion.button>
  );
}
