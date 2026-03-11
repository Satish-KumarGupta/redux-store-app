import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
}

const variants = {
  primary:
    'bg-brand-500 hover:bg-brand-400 text-dark-950 font-semibold shadow-lg shadow-brand-900/40',
  secondary:
    'bg-dark-700 hover:bg-dark-600 text-dark-100 border border-dark-600 hover:border-dark-500',
  ghost:
    'bg-transparent hover:bg-dark-800 text-dark-300 hover:text-dark-100',
  danger:
    'bg-red-600 hover:bg-red-500 text-white font-semibold shadow-lg shadow-red-900/30',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-xl',
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => (
  <button
    disabled={disabled || loading}
    className={`
      inline-flex items-center justify-center gap-2 transition-all duration-200
      font-body cursor-pointer select-none
      disabled:opacity-50 disabled:cursor-not-allowed
      active:scale-[0.97]
      ${variants[variant]} ${sizes[size]}
      ${fullWidth ? 'w-full' : ''}
      ${className}
    `}
    {...props}
  >
    {loading && (
      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
    )}
    {children}
  </button>
)
