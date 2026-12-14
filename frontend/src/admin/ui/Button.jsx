export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const sizeCls = size === 'sm' ? 'adm-btn-sm' : '';
  return (
    <button
      type={type}
      className={`adm-btn adm-btn-${variant} ${sizeCls} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({
  variant = 'default',
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const varCls = variant === 'danger' ? 'danger' : '';
  return (
    <button
      type={type}
      className={`adm-icon-btn ${varCls} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
