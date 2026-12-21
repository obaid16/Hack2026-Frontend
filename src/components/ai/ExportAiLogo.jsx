'use client';

export function ExportAiLogo({ size = 'md', showOnline = false, className = '' }) {
  const dims =
    size === 'sm'
      ? 'h-7 w-7'
      : size === 'lg'
        ? 'h-10 w-10'
        : 'h-8 w-8';
  const dotDims = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#082B4C] via-[#102B50] to-[#078F85] text-white shadow-sm ${dims} ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <path
          d="M12 2.75L14.2 8.2L19.65 10.4L14.2 12.6L12 18.05L9.8 12.6L4.35 10.4L9.8 8.2L12 2.75Z"
          fill="#5CE8D5"
        />
        <circle cx="18.2" cy="17.8" r="2.1" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
      {showOnline && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-white bg-emerald-400 ${dotDims}`}
        />
      )}
    </span>
  );
}
