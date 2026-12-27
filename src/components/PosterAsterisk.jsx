import React from 'react';

export function PosterAsterisk({ className = '', spin = false, style }) {
  return (
    <span
      className={`poster-asterisk ${spin ? 'poster-asterisk--spin' : ''} ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" fill="currentColor" width="1em" height="1em">
        <rect x="42" y="6" width="16" height="88" />
        <rect x="42" y="6" width="16" height="88" transform="rotate(60 50 50)" />
        <rect x="42" y="6" width="16" height="88" transform="rotate(120 50 50)" />
      </svg>
    </span>
  );
}
