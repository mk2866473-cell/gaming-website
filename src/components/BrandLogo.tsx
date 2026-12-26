/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-xl'
  };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[var(--surface)] border border-[var(--border)] shadow-sm transition-all duration-200 group-hover:border-[var(--primary)] group-hover:bg-[var(--surface-raised)] group-hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] ${sizeClasses[size]} ${className}`}
    >
      <img
        src="/logo.svg"
        alt="GamingToolsHub"
        width={48}
        height={48}
        decoding="async"
        className="w-full h-full object-contain"
      />
    </div>
  );
}
