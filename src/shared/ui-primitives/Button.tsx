import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Button as DesignSystemButton } from '@shared/design-system';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  loading = false,
  className = '',
  disabled,
  children,
  ...rest
}: ButtonProps) {
  const variants: Record<NonNullable<ButtonProps['variant']>, 'primaire' | 'secondaire' | 'danger'> = {
    primary: 'primaire',
    secondary: 'secondaire',
    danger: 'danger',
  };

  return (
    <DesignSystemButton
      variante={variants[variant]}
      disabled={disabled}
      className={className}
      chargement={loading}
      {...rest}
    >
      {children}
    </DesignSystemButton>
  );
}
