'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpatialLoadingSkeletonProps {
  label?: string;
}

export const SpatialLoadingSkeleton: React.FC<SpatialLoadingSkeletonProps> = ({
  label = 'Loading viewport…',
}) => {
  return (
    <div className="flex h-full w-full min-h-[400px] items-center justify-center bg-slate-100 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
      <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
        <div className="text-xs font-medium">{label}</div>
      </div>
    </div>
  );
};
