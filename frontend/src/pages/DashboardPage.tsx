import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  Layers,
  Lock,
  LockOpen,
  PlusCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import type { DashboardStats } from '../types';
import { BannerHourglassIllustration } from '../components/Illustrations';
import { CapsuleCard } from '../components/CapsuleCard';
import { formatLocalDateTime } from '../utils/time';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'locked' | 'unlocked'>('all');

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get<DashboardStats>('/dashboard/stats');
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const filteredRecent = useMemo(() => {
    if (!data) return [];
    return data.recent_capsules.filter((c) => {
      if (statusFilter === 'locked' && !c.is_locked) return false;
      if (statusFilter === 'unlocked' && c.is_locked) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, search, statusFilter]);

  return (
    <div className="space-y-7">
      {/* Hero Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-[#8B5CF6]/25"
        style={{
          background:
            'linear-gradient(125deg, rgba(21,31,56,0.95) 0%, rgba(13,22,43,0.98) 55%, rgba(49,46,129,0.5) 100%)',
        }}
      >
        <div className="grid md:grid-cols-3 gap-6 items-center relative z-10">
          <div className="md:col-span-2">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Preserve today. <span className="text-gradient-cyan">Unlock tomorrow.</span>
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#CBD5E1] max-w-xl">
              Create digital time capsules to store your messages, photos, and memories and unlock
              them on a future date.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/create"
                className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 shadow-glow-purple"
              >
                <PlusCircle className="w-4 h-4" />
                Create New Capsule
              </Link>
              {data?.upcoming_unlock && (
                <Link
                  to={`/capsules/${data.upcoming_unlock.id}`}
                  className="px-4 py-3 rounded-xl bg-[#0D162B]/80 border border-white/10 hover:border-[#22D3EE]/50 text-xs text-[#CBD5E1] inline-flex items-center gap-2 transition"
                >
                  <Clock className="w-3.5 h-3.5 text-[#22D3EE]" />
                  Next unlock: <strong className="text-white">{data.upcoming_unlock.title}</strong>{' '}
                  ({formatLocalDateTime(data.upcoming_unlock.unlock_at)})
                </Link>
              )}
            </div>
          </div>

          <div className="hidden md:flex justify-end">
            <BannerHourglassIllustration className="w-60 h-40" />
          </div>
        </div>
      </motion.section>

      {/* Stats Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-[#151F38]/70 animate-pulse" />
          ))
        ) : (
          <>
            <div className="rounded-2xl p-5 glass-card border-[#8B5CF6]/30 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[#A78BFA]">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-[#94A3B8]">Total Capsules</div>
                <div className="text-2xl font-bold text-white mt-0.5">
                  {data?.stats.total ?? 0}
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-5 glass-card border-[#FBBF24]/25 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FBBF24]/15 border border-[#FBBF24]/35 flex items-center justify-center text-[#FBBF24]">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-[#94A3B8]">Locked</div>
                <div className="text-2xl font-bold text-white mt-0.5">
                  {data?.stats.locked ?? 0}
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-5 glass-card border-[#34D399]/30 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#34D399]/15 border border-[#34D399]/35 flex items-center justify-center text-[#34D399]">
                <LockOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-[#94A3B8]">Unlocked</div>
                <div className="text-2xl font-bold text-white mt-0.5">
                  {data?.stats.unlocked ?? 0}
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Recent Capsules Header + Search + Filter */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#8B5CF6]" />
            <h2 className="text-xl font-bold text-white">My Capsules</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search capsules..."
                className="rounded-xl bg-[#151F38] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-9 pr-4 py-2 text-sm text-white placeholder-[#64748B] w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-xl bg-[#151F38] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2 text-sm text-[#E2E8F0]"
            >
              <option value="all">All Capsules</option>
              <option value="locked">Locked Only</option>
              <option value="unlocked">Unlocked Only</option>
            </select>
          </div>
        </div>

        {/* Grid / Empty / Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 rounded-2xl bg-[#151F38]/70 animate-pulse" />
            ))}
          </div>
        ) : filteredRecent.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 flex items-center justify-center mx-auto text-[#A78BFA] mb-3">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white">No capsules found</h3>
            <p className="text-sm text-[#94A3B8] mt-1">
              {data?.stats.total === 0
                ? 'Seal your first digital time capsule to get started.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
            <Link
              to="/create"
              className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white mt-5"
            >
              <PlusCircle className="w-4 h-4" />
              Create Capsule
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRecent.map((capsule) => (
              <CapsuleCard
                key={capsule.id}
                capsule={capsule}
                onUnlockReached={fetchStats}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
