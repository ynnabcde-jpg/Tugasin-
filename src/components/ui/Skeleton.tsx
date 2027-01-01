import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`tugasin-shimmer rounded-xl ${className}`} aria-hidden="true" />
);
