import React from 'react';
import { classNames } from '../../lib/utils';

export const Card = ({ children, className, ...props }) => {
  return (
    <div className={classNames('bg-surface dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-secondary-200 dark:border-gray-700 overflow-hidden transition-colors duration-300', className)} {...props}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className, ...props }) => {
  return (
    <div className={classNames('px-6 py-5 border-b border-secondary-200 dark:border-gray-700 flex items-center justify-between space-x-3', className)} {...props}>
      {children}
    </div>
  );
};

export const CardTitle = ({ children, className, ...props }) => {
  return (
    <h3 className={classNames('text-lg leading-6 font-medium text-textMain dark:text-white', className)} {...props}>
      {children}
    </h3>
  );
};

export const CardContent = ({ children, className, ...props }) => {
  return (
    <div className={classNames('px-6 py-5', className)} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({ children, className, ...props }) => {
  return (
    <div className={classNames('px-6 py-4 border-t border-secondary-200 dark:border-gray-700 bg-secondary-50 dark:bg-gray-800/50 flex items-center justify-end space-x-3', className)} {...props}>
      {children}
    </div>
  );
};
