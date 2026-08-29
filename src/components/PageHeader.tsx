import React from 'react';
import { motion } from 'motion/react';

interface PageHeaderProps {
  badge?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  accentTitle?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badge,
  eyebrow,
  title,
  subtitle,
  accentTitle,
}) => {
  const displayBadge = badge || eyebrow;

  return (
    <div className="relative pt-32 pb-14 sm:pt-40 sm:pb-16 max-w-5xl mx-auto px-6 sm:px-8">
      {displayBadge && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-4 mb-6"
        >
          <span className="h-[1px] w-12 bg-[#0066FF]" />
          <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono font-medium">
            {displayBadge}
          </span>
        </motion.div>
      )}

      <motion.h1
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tighter uppercase leading-[0.95]"
      >
        {title}{' '}
        {accentTitle && (
          <span className="text-zinc-600 block sm:inline">
            {accentTitle}
          </span>
        )}
      </motion.h1>

      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 text-sm sm:text-base text-zinc-400 font-light leading-relaxed max-w-2xl"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
};
