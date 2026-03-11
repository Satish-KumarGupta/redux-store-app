import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'outline'
  size?: 'sm' | 'md'
}

const variants = {
  default:  'bg-dark-700 text-dark-200',
  success:  'bg-brand-900/60 text-brand-400 border border-brand-700/40',
  warning:  'bg-amber-900/40 text-amber-400 border border-amber-700/40',
  danger:   'bg-red-900/40 text-red-400 border border-red-700/40',
  outline:  'border border-dark-600 text-dark-300',
}

const sizes = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
}) => (
  <span
    className={`inline-flex items-center rounded-full font-mono font-medium tracking-wide
      ${variants[variant]} ${sizes[size]}`}
  >
    {children}
  </span>
)
