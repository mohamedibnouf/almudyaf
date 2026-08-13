'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

interface CountdownProps {
  targetDate: string;
  targetTime?: string;
}

export function Countdown({ targetDate, targetTime }: CountdownProps) {
  const t = useTranslations('invitation');
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const target = new Date(`${targetDate}T${targetTime || '00:00:00'}`);

    const tick = () => {
      const now = new Date();
      const diff = target.getTime() - now.getTime();
      if (diff <= 0) {
        setExpired(true);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetDate, targetTime]);

  if (expired) return null;

  const units = [
    { value: timeLeft.days, label: t('days') },
    { value: timeLeft.hours, label: t('hours') },
    { value: timeLeft.minutes, label: t('minutes') },
    { value: timeLeft.seconds, label: t('seconds') },
  ];

  return (
    <div className="flex justify-center gap-3 md:gap-4">
      {units.map((unit) => (
        <div key={unit.label} className="text-center">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center">
            <span className="text-2xl md:text-3xl font-bold text-gold">{unit.value}</span>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground mt-2">{unit.label}</p>
        </div>
      ))}
    </div>
  );
}
