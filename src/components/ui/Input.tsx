import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  ...props
}) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-dark-300 font-body">
        {label}
      </label>
    )}
    <div className="relative">
      {icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500">
          {icon}
        </span>
      )}
      <input
        className={`
          w-full bg-dark-800 border rounded-xl px-4 py-3 text-sm font-body
          text-dark-100 placeholder-dark-500
          transition-all duration-200 outline-none
          focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20
          ${error ? 'border-red-500' : 'border-dark-700'}
          ${icon ? 'pl-10' : ''}
          ${className}
        `}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-red-400 font-body">{error}</p>}
  </div>
)
