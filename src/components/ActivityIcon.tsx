import React from 'react';
import {
  ArrowDownToLine,
  CableCar,
  Compass,
  Fan,
  Flame,
  Landmark,
  Orbit,
  Sunrise,
  Trees,
  Waves,
  Wind,
} from 'lucide-react';

interface ActivityIconProps {
  slug: string;
  className?: string;
}

export function getActivityAccentClasses(slug: string): string {
  switch (slug) {
    case 'bungee-jumping-rishikesh':
      return 'bg-rose-50 text-rose-600 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
    case 'river-rafting-rishikesh':
      return 'bg-sky-50 text-sky-600 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30';
    case 'giant-swing-rishikesh':
      return 'bg-orange-50 text-orange-600 border-orange-200/80 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30';
    case 'zipline-rishikesh':
      return 'bg-emerald-50 text-emerald-600 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'flying-fox-rishikesh':
      return 'bg-indigo-50 text-indigo-600 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';
    case 'paramotoring-rishikesh':
      return 'bg-violet-50 text-violet-600 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30';
    case 'triveni-ghat-rishikesh':
      return 'bg-amber-50 text-amber-600 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    case 'lakshman-jhula-rishikesh':
      return 'bg-teal-50 text-teal-600 border-teal-200/80 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30';
    case 'ram-jhula-parmarth-rishikesh':
      return 'bg-amber-50 text-amber-600 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    case 'beatles-ashram-rishikesh':
      return 'bg-lime-50 text-lime-700 border-lime-200/80 dark:bg-lime-500/15 dark:text-lime-300 dark:border-lime-500/30';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

export const ActivityIcon: React.FC<ActivityIconProps> = ({
  slug,
  className = 'h-4 w-4',
}) => {
  switch (slug) {
    case 'bungee-jumping-rishikesh':
      return <ArrowDownToLine className={className} />;
    case 'river-rafting-rishikesh':
      return <Waves className={className} />;
    case 'giant-swing-rishikesh':
      return <Orbit className={className} />;
    case 'zipline-rishikesh':
      return <CableCar className={className} />;
    case 'flying-fox-rishikesh':
      return <Wind className={className} />;
    case 'paramotoring-rishikesh':
      return <Fan className={className} />;
    case 'lakshman-jhula-rishikesh':
      return <Landmark className={className} />;
    case 'triveni-ghat-rishikesh':
      return <Flame className={className} />;
    case 'ram-jhula-parmarth-rishikesh':
      return <Sunrise className={className} />;
    case 'beatles-ashram-rishikesh':
      return <Trees className={className} />;
    default:
      return <Compass className={className} />;
  }
};
