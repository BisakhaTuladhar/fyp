import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { classNames } from '../../lib/utils';

const Input = React.forwardRef(({
  label,
  error,
  leftIcon,
  rightIcon,
  helperText,
  id,
  className,
  wrapperClassName,
  showPasswordToggle,
  type = 'text',
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const inputId = id || (label ? label.replace(/\s+/g, '-').toLowerCase() : Math.random().toString());

  const isPassword = type === 'password';
  const currentType = isPassword && showPassword ? 'text' : type;

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className={classNames('w-full', wrapperClassName)}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          id={inputId}
          type={currentType}
          className={classNames(
            'block w-full rounded-md shadow-sm sm:text-sm transition-colors',
            'border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-primary-500 outline-none',
            'dark:bg-gray-800 dark:text-white dark:placeholder-gray-500',
            error ? 'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500' : 'text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500',
            leftIcon ? 'pl-10' : 'pl-3',
            (rightIcon || (isPassword && showPasswordToggle)) && !error ? 'pr-10' : 'pr-3',
            className
          )}
          {...props}
        />

        {(rightIcon || (isPassword && showPasswordToggle)) && !error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            {isPassword && showPasswordToggle ? (
              <button
                type="button"
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            ) : (
              <div className="text-gray-400 dark:text-gray-500 pointer-events-none">
                {rightIcon}
              </div>
            )}
          </div>
        )}
      </div>

      {error ? (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400" id={`${inputId}-error`}>
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400" id={`${inputId}-helper`}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
