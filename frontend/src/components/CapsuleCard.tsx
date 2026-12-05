import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Hourglass, Lock, LockOpen, Paperclip } from 'lucide-react';
import type { Capsule } from '../types';
import { formatLocalDate } from '../utils/time';
import { CategoryThumbnail } from './Illustrations';
import { CountdownTimer } from './CountdownTimer';

interface CapsuleCardProps {
  capsule: Capsule;
  onUnlockReached?: () => void;
}

export const CapsuleCard: React.FC<CapsuleCardProps> = ({ capsule, onUnlockReached }) => {
  const isLocked = capsule.is_locked;

  return (
    <Link
      to={`/capsules/${capsule.id}`}
      className={`flex flex-col justify-between h-full rounded-2xl p-5 glass-card glass-card-hover relative overflow-hidden ${
        isLocked
          ? 'border-[#8B5CF6]/30 hover:border-[#8B5CF6]/60'
          : 'border-[#34D399]/35 hover:border-[#34D399]/65'
      }`}
    >
      <div>
        {/* Top Row: Thumbnail + Status Badge */}
        <div className="flex items-start justify-between gap-3">
          <CategoryThumbnail category={capsule.category} isLocked={isLocked} />
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
              isLocked
                ? 'bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/40'
                : 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/40'
            }`}
          >
            {isLocked ? <Lock className="w-3 h-3" /> : <LockOpen className="w-3 h-3" />}
            {isLocked ? 'Locked' : 'Unlocked'}
          </span>
        </div>

        {/* Title & Subtitle */}
        <div className="mt-3.5">
          <h3 className="font-semibold text-[#F8FAFC] text-base leading-snug break-words">
            {capsule.title}
          </h3>
          <p className="text-xs text-[#94A3B8] mt-1.5 line-clamp-2 break-words">
            {isLocked
              ? `${capsule.category} • Sealed until unlock date`
              : capsule.message || `${capsule.category} • Ready to view`}
          </p>
        </div>
      </div>

      {/* Bottom Section: Metadata + Countdown/Unlocked */}
      <div>
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
            <span>
              Unlock: <span className="text-[#E2E8F0] font-medium">{formatLocalDate(capsule.unlock_at)}</span>
            </span>
          </span>
          {capsule.has_attachment && (
            <span className="inline-flex items-center gap-1 text-[#22D3EE]" title="Has attachment">
              <Paperclip className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        <div className="mt-3">
          {isLocked ? (
            <div className="flex items-center gap-2.5">
              <Hourglass className="w-4 h-4 text-[#A78BFA] shrink-0" />
              <div className="flex-1">
                <CountdownTimer
                  unlockAt={capsule.unlock_at}
                  serverTime={capsule.server_time}
                  onReachZero={onUnlockReached}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#34D399]/12 border border-[#34D399]/30 px-3.5 py-2.5 flex items-center justify-center gap-2 text-xs font-medium text-[#34D399]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Unlocked on {formatLocalDate(capsule.unlock_at)}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};
