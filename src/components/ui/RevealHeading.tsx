import React from 'react';
import { motion } from 'motion/react';

interface RevealHeadingProps {
  children: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  stagger?: boolean;
  delay?: number;
}

export const RevealHeading: React.FC<RevealHeadingProps> = ({
  children,
  className = '',
  as = 'h2',
  stagger = true,
  delay = 0,
}) => {
  const words = children.split(' ');

  if (!stagger) {
    const Component = motion[as] || motion.h2;
    return (
      <Component
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
        delayChildren: delay,
      },
    },
  };

  const child = {
    hidden: {
      opacity: 0,
      y: 18,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  const Component = motion[as] || motion.h2;

  return (
    <Component
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      className={`${className} flex flex-wrap gap-x-[0.25em] gap-y-1`}
    >
      {words.map((word, index) => (
        <motion.span
          key={index}
          variants={child}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </Component>
  );
};
