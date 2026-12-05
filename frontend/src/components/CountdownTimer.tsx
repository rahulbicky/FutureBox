import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getCountdownParts, pad2 } from '../utils/time';

interface CountdownTimerProps {
  unlockAt: string;
  serverTime?: string;
  variant?: 'compact' | 'boxes';
  onReachZero?: () => void;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  unlockAt,
  serverTime,
  variant = 'compact',
  onReachZero,
}) => {
  const serverOffsetMs = useMemo(() => {
    if (!serverTime) return 0;
    const serverMs = new Date(serverTime).getTime();
    return Number.isNaN(serverMs) ? 0 : serverMs - Date.now();
  }, [serverTime]);

  const [parts, setParts] = useState(() => getCountdownParts(unlockAt, serverOffsetMs));
  const hasFiredRef = useRef(false);
  const onReachZeroRef = useRef(onReachZero);
  onReachZeroRef.current = onReachZero;

  useEffect(() => {
    hasFiredRef.current = false;
    const update = () => {
      const next = getCountdownParts(unlockAt, serverOffsetMs);
      setParts(next);
      if (next.totalSeconds === 0 && !hasFiredRef.current) {
        hasFiredRef.current = true;
        if (onReachZeroRef.current) {
          onReachZeroRef.current();
        }
      }
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [unlockAt, serverOffsetMs]);

  if (variant === 'boxes') {
    const items = [
      { label: 'Days', value: String(parts.days).padStart(2, '0') },
      { label: 'Hours', value: pad2(parts.hours) },
      { label: 'Minutes', value: pad2(parts.minutes) },
      { label: 'Seconds', value: pad2(parts.seconds) },
    ];
    return (
      <div className="grid grid-cols-4 gap-2.5">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-[#0D162B]/90 border border-[#8B5CF6]/25 px-2 py-3 text-center"
          >
            <div className="font-mono text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight">
              {item.value}
            </div>
            <div className="text-[11px] text-[#94A3B8] mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#0A1128]/90 border border-white/10 px-3 py-2.5">
      <div className="grid grid-cols-4 gap-1 text-center font-mono">
        <div>
          <div className="text-base sm:text-lg font-bold text-white">
            {String(parts.days).padStart(2, '0')}
          </div>
          <div className="text-[10px] text-[#94A3B8]">Days</div>
        </div>
        <div>
          <div className="text-base sm:text-lg font-bold text-white">{pad2(parts.hours)}</div>
          <div className="text-[10px] text-[#94A3B8]">Hrs</div>
        </div>
        <div>
          <div className="text-base sm:text-lg font-bold text-white">{pad2(parts.minutes)}</div>
          <div className="text-[10px] text-[#94A3B8]">Min</div>
        </div>
        <div>
          <div className="text-base sm:text-lg font-bold text-[#22D3EE]">
            {pad2(parts.seconds)}
          </div>
          <div className="text-[10px] text-[#94A3B8]">Sec</div>
        </div>
      </div>
    </div>
  );
};
