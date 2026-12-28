import React from 'react';

export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="nn-loading" role="status" aria-live="polite">
      <span className="nn-spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
