import React from 'react';

export function GlassSkeleton({ className = 'h-24 w-full rounded-3xl' }) {
  return <div className={`glass-skeleton ${className}`} aria-hidden="true" />;
}
