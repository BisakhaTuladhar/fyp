'use client';
import { Loader2 } from 'lucide-react';
import { classNames } from '../../lib/utils';

export const Loader = ({ size = 'md', className, title, description, fullscreen = false }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const content = (
    <div className={classNames('flex flex-col items-center justify-center space-y-4', className)}>
      <Loader2 className={classNames('animate-spin text-primary-500', sizes[size] || sizes.md)} />
      {title && <h3 className="text-lg font-medium text-gray-900 dark:text-white">{title}</h3>}
      {description && <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm text-center">{description}</p>}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};

// Skeleton mapping simple loading bars block dynamically
export const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={classNames('animate-pulse rounded-md bg-gray-200 dark:bg-gray-700', className)}
      {...props}
    />
  );
};
