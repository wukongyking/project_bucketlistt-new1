'use client';

import dynamic from 'next/dynamic';

const World = dynamic(() => import('./World').then((mod) => mod.World), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        background:
          'linear-gradient(180deg, #38cae6 0%, #1385a8 36%, #09456b 76%, #052942 100%)',
      }}
    />
  ),
});

export function WorldLoader() {
  return <World />;
}
