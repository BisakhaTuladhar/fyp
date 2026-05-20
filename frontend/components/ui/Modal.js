'use client';
import { Fragment, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { classNames } from '../../lib/utils';

export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isMounted || !isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-full m-4'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-gray-900/75 dark:bg-black/80 backdrop-blur-sm p-4 sm:p-0">
      {/* Backdrop */}
      <div className="fixed inset-0 transition-opacity" onClick={onClose} aria-hidden="true" />

      {/* Modal panel */}
      <div
        className={classNames(
          'relative transform overflow-hidden rounded-xl bg-white dark:bg-gray-800 text-left shadow-xl dark:shadow-2xl transition-all w-full my-8',
          sizes[size] || sizes.md
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 px-6 py-4">
          {title && <h3 className="text-lg font-semibold leading-6 text-gray-900 dark:text-white">{title}</h3>}
          <button
            type="button"
            className="rounded-md bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ml-auto"
            onClick={onClose}
          >
            <span className="sr-only">Close</span>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {children}
        </div>
      </div>
    </div>
  );
};
