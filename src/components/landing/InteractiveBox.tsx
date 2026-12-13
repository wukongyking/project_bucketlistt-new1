'use client';

import React, { useState } from 'react';

interface InteractiveBoxProps {
  children: React.ReactNode;
  className?: string;
}

export const InteractiveBox: React.FC<InteractiveBoxProps> = ({
  children,
  className = '',
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      onClick={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={`ppt-interactive-box ${expanded ? 'is-expanded' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
