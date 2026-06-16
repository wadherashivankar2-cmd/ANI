/**
 * Skeleton — shimmer loading placeholder component
 * Variants: rectangular | text | title | circular | wave
 */
export default function Skeleton({ className = '', variant = 'rectangular' }) {
  const variantClass = {
    text:        'rounded-lg h-4 w-full',
    rectangular: 'rounded-xl w-full h-full',
    circular:    'rounded-full',
    title:       'rounded-xl h-7 w-3/4',
    wave:        'rounded-lg h-3 w-full',
  }[variant] || 'rounded-xl w-full h-full';

  return (
    <div
      className={`skeleton-base ${variantClass} ${className}`}
      role="status"
      aria-label="Loading…"
    />
  );
}
