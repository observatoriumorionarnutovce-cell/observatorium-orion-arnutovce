import { useEffect, useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  isNeutralPlaceholder?: boolean;
  placeholderLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  isNeutralPlaceholder = false,
  placeholderLabel,
  loading = 'lazy',
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showPlaceholder = isNeutralPlaceholder || hasError || !src || !src.trim();

  if (showPlaceholder) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-surface-container-lowest via-surface-container to-surface-container-high text-on-surface-variant p-4 text-center overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 200 120"
          preserveAspectRatio="none"
        >
          <circle cx="30" cy="25" r="1.2" fill="#ffd165" />
          <circle cx="85" cy="18" r="1" fill="#dde2f6" />
          <circle cx="150" cy="30" r="1.5" fill="#ffd165" />
          <circle cx="170" cy="78" r="1" fill="#dde2f6" />
          <circle cx="62" cy="90" r="1.2" fill="#ffcf96" />
          <circle cx="120" cy="60" r="24" stroke="#ffd165" strokeWidth="0.6" strokeDasharray="3 3" fill="none" />
        </svg>
        <span aria-hidden="true" className="material-symbols-outlined text-primary text-3xl mb-1.5 relative z-10">
          nights_stay
        </span>
        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase relative z-10 max-w-[24ch] line-clamp-2">
          {fallbackTitle || alt}
        </span>
        {placeholderLabel && (
          <span className="mt-1 text-[11px] leading-tight text-on-surface-variant/75 relative z-10 max-w-[28ch]">
            {placeholderLabel}
          </span>
        )}
      </div>
    );
  }

  const resolvedSrc =
    src.startsWith('/src/assets/') || src.startsWith('/images/')
      ? `${import.meta.env.BASE_URL ?? '/'}${src.slice(1)}`
      : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
