import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function GlassIconTile({
  icon: Icon,
  active = false,
  motionType = 'default', // 'bell' | 'home' | 'search' | 'qr' | 'check' | 'upload' | 'default'
  size = 'md', // 'header' (40px) | 'sm' (36px) | 'md' (44px) | 'lg' (48px)
  className = '',
}) {
  const prefersReduced = useReducedMotion();

  const sizeMap = {
    header: { box: 'w-10 h-10 rounded-xl', icon: 'w-[18px] h-[18px]' },
    sm: { box: 'w-9 h-9 rounded-xl', icon: 'w-4 h-4' },
    md: { box: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5' },
    lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6' },
  };

  const hoverVariants = {
    bell: { rotate: [0, -16, 14, -10, 8, 0], transition: { duration: 0.55 } },
    home: { y: [0, -4, 0, -2, 0], transition: { duration: 0.45 } },
    search: { scale: 1.15, rotate: -8, transition: { type: 'spring', stiffness: 400 } },
    upload: { y: [0, -5, 0], transition: { duration: 0.6, repeat: Infinity } },
    qr: { scale: 1.06 },
    check: { scale: 1.12 },
    default: { scale: 1.08, rotate: 4 },
  };

  const dims = sizeMap[size] || sizeMap.md;

  return (
    <motion.span
      whileHover={prefersReduced ? undefined : hoverVariants[motionType] || hoverVariants.default}
      whileTap={prefersReduced ? undefined : { scale: 0.92 }}
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden transition-all duration-200 ${
        dims.box
      } ${
        active
          ? 'bg-gradient-to-br from-[#FF6A1A]/35 to-[#E84A00]/20 border border-[#FF8A3D]/60 text-[#FF8A3D] shadow-[0_0_20px_rgba(255,106,26,0.45),inset_0_1px_0_rgba(255,255,255,0.4)]'
          : 'liquid-glass text-white/85'
      } ${className}`}
    >
      {Icon && (
        <Icon
          className={`${dims.icon} ${active ? 'drop-shadow-[0_0_8px_rgba(255,138,61,0.8)]' : ''}`}
          strokeWidth={1.75}
        />
      )}
      {motionType === 'qr' && !prefersReduced && (
        <span className="pointer-events-none absolute left-1.5 right-1.5 h-[1.5px] bg-[#FF8A3D] shadow-[0_0_6px_#FF6A1A] animate-scan-beam" />
      )}
    </motion.span>
  );
}
