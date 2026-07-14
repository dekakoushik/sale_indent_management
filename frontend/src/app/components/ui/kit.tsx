'use client';

import React from 'react';

// Breadcrumb component for SaaS hierarchy
interface BreadcrumbProps {
  items: { label: string; href?: string }[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {item.href ? (
            <a href={item.href} className="hover:text-gray-600 transition-colors duration-150">
              {item.label}
            </a>
          ) : (
            <span className="text-gray-600 font-bold">{item.label}</span>
          )}
          {index < items.length - 1 && <span className="text-gray-300">/</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}

// Upgraded Page Header following strict typography specs
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumb?: { label: string; href?: string }[];
}

export function PageHeader({ title, subtitle, actions, breadcrumb }: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-gray-100 pb-6 mb-8">
      <div className="space-y-1">
        {breadcrumb && <Breadcrumb items={breadcrumb} />}
        <h1 className="text-[32px] font-extrabold text-gray-900 tracking-tight leading-none">{title}</h1>
        {subtitle && <p className="text-base font-medium text-gray-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

// Enterprise SaaS card with hover scale/shadow transitions
interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export function Card({ children, className = '', title }: CardProps) {
  return (
    <div className={`bg-white rounded-[16px] border border-gray-200 premium-shadow p-6 transition-all duration-200 hover:shadow-md hover:scale-[1.002] ${className}`}>
      {title && <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-50 pb-2">{title}</h3>}
      {children}
    </div>
  );
}

// Upgraded Button variations (primary, secondary, outline, ghost, danger)
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  children: React.ReactNode;
}

export function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  const baseStyle = 'inline-flex items-center justify-center gap-2 rounded-[12px] px-5 h-[44px] font-bold text-sm transition-all duration-200 focus:outline-none disabled:opacity-50';
  
  const variants = {
    primary: 'bg-[#F15A2B] text-white hover:bg-[#d94a1d] shadow-sm shadow-orange-500/10 active:scale-95 duration-100',
    secondary: 'bg-[#F8F9FB] border border-[#E5E7EB] text-gray-700 hover:bg-[#F3F4F6] active:scale-95 duration-100',
    outline: 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 active:scale-95 duration-100',
    ghost: 'text-gray-500 hover:bg-gray-50 hover:text-gray-800',
    danger: 'bg-red-500 text-white hover:bg-red-600 active:scale-95',
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

// Standard Form Input Component
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="w-full space-y-2">
      {label && <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>}
      <input
        className={`w-full rounded-[12px] border border-gray-200 h-[44px] px-4 text-sm text-gray-900 placeholder-gray-400 input-premium focus:outline-none focus:ring-1 focus:ring-[#F15A2B] ${className}`}
        {...props}
      />
      {error && <span className="block text-xs font-semibold text-red-500 mt-1">{error}</span>}
    </div>
  );
}

import ReactSelect from 'react-select';

// Standard Form Dropdown Selector Component
interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange?: (e: { target: { name: string; value: string } }) => void;
}

export function Select({ label, error, options, className = '', value, onChange, name, disabled, ...props }: SelectProps) {
  const [inputValue, setInputValue] = React.useState('');
  const selectedOption = options.find((opt) => opt.value === String(value)) || null;

  const handleChange = (selected: any) => {
    if (onChange) {
      onChange({
        target: {
          name: name || '',
          value: selected ? selected.value : '',
        },
      });
    }
  };

  // Limit options to improve performance. The user can type to filter more.
  const filteredOptions = options
    .filter(opt => opt.label.toLowerCase().includes(inputValue.toLowerCase()))
    .slice(0, 50);
    
  // Also include the selected option even if it's not in the first 50
  if (selectedOption && !filteredOptions.find(o => o.value === selectedOption.value)) {
    filteredOptions.unshift(selectedOption);
  }

  return (
    <div className={`w-full space-y-2 ${className}`}>
      {label && <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>}
      <ReactSelect
        options={filteredOptions}
        onInputChange={(val) => setInputValue(val)}
        value={selectedOption}
        onChange={handleChange}
        isDisabled={disabled}
        isClearable={false}
        classNamePrefix="react-select"
        styles={{
          control: (base, state) => ({
            ...base,
            height: '44px',
            minHeight: '44px',
            borderRadius: '12px',
            borderColor: state.isFocused ? '#F15A2B' : '#E5E7EB',
            boxShadow: state.isFocused ? '0 0 0 1px #F15A2B' : 'none',
            '&:hover': {
              borderColor: state.isFocused ? '#F15A2B' : '#D1D5DB',
            },
            fontSize: '14px',
            backgroundColor: disabled ? '#F9FAFB' : 'white',
          }),
          menu: (base) => ({
            ...base,
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            border: '1px solid #E5E7EB',
            zIndex: 50,
          }),
          option: (base, state) => ({
            ...base,
            fontSize: '14px',
            backgroundColor: state.isSelected ? '#F15A2B' : state.isFocused ? '#FFF3F0' : 'white',
            color: state.isSelected ? 'white' : '#111827',
            cursor: 'pointer',
            padding: '10px 14px',
            '&:active': {
              backgroundColor: '#F15A2B',
              color: 'white',
            },
          }),
          singleValue: (base) => ({
            ...base,
            color: '#111827',
          })
        }}
      />
      {error && <span className="block text-xs font-semibold text-red-500 mt-1">{error}</span>}
    </div>
  );
}

// Badge Indicators for Workflow statuses
interface BadgeProps {
  status: string;
}

export function Badge({ status }: BadgeProps) {
  const normalized = status.toUpperCase();
  const classes: any = {
    APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    SUBMITTED: 'bg-blue-50 text-blue-700 border-blue-100',
    PENDING: 'bg-blue-50 text-blue-700 border-blue-100',
    DRAFT: 'bg-gray-50 text-gray-650 border-gray-200',
    REJECTED: 'bg-red-50 text-red-700 border-red-100',
    CANCELLED: 'bg-red-50 text-red-700 border-red-100',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${classes[normalized] || 'bg-gray-50 text-gray-600 border-gray-150'}`}>
      {status}
    </span>
  );
}

// Reusable Empty State component matching the specifications
interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, actionText, onAction, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-gray-200 rounded-[16px] bg-white shadow-sm space-y-4">
      {icon ? (
        <div className="p-4 bg-gray-50 text-gray-400 rounded-full">{icon}</div>
      ) : (
        <div className="h-16 w-16 text-gray-300 flex items-center justify-center bg-gray-50 rounded-full font-bold">📂</div>
      )}
      <div className="space-y-1">
        <h4 className="text-lg font-bold text-gray-800">{title}</h4>
        <p className="text-sm font-medium text-gray-400 max-w-sm">{description}</p>
      </div>
      {actionText && onAction && (
        <Button onClick={onAction} className="mt-2">
          {actionText}
        </Button>
      )}
    </div>
  );
}
