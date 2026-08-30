import React from 'react';

export function AuroraField({ className = '' }) {
  return (
    <div className={`aurora-field ${className}`} aria-hidden="true">
      <div className="aurora-blob aurora-blob-a" />
      <div className="aurora-blob aurora-blob-b" />
      <div className="aurora-blob aurora-blob-c" />
    </div>
  );
}
