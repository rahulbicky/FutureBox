import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, PlusCircle, Search } from 'lucide-react';
import api from '../services/api';
import { CAPSULE_CATEGORIES, type Capsule } from '../types';
import { CapsuleCard } from '../components/CapsuleCard';

export const MyCapsulesPage: React.FC = () => {
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('unlock_asc');

  const fetchCapsules = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ capsules: Capsule[] }>('/capsules', {
        params: {
          search: search.trim() || undefined,
          category: category !== 'All' ? category : undefined,
          status,
          sort,
        },
      });
      setCapsules(res.data.capsules);
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort]);

  useEffect(() => {
    const timer = window.setTimeout(fetchCapsules, 180);
    return () => window.clearTimeout(timer);
  }, [fetchCapsules]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-[#8B5CF6]" />
            My Capsules
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Browse, search, and manage all your sealed and unlocked time capsules.
          </p>
        </div>

        <Link
          to="/create"
          className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" />
          New Capsule
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
            className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none pl-9 pr-3 py-2.5 text-sm text-white placeholder-[#64748B]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2.5 text-sm text-white"
        >
          <option value="All">All Categories</option>
          {CAPSULE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2.5 text-sm text-white"
        >
          <option value="all">All Statuses</option>
          <option value="locked">Locked Only</option>
          <option value="unlocked">Unlocked Only</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2.5 text-sm text-white"
        >
          <option value="unlock_asc">Unlock Date (Soonest)</option>
          <option value="unlock_desc">Unlock Date (Furthest)</option>
          <option value="created_desc">Newest Created</option>
          <option value="created_asc">Oldest Created</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-[#151F38]/70 animate-pulse" />
          ))}
        </div>
      ) : capsules.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <h3 className="text-lg font-semibold text-white">No matching capsules</h3>
          <p className="text-sm text-[#94A3B8] mt-1">
            Create a new time capsule or clear your active filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {capsules.map((capsule) => (
            <CapsuleCard
              key={capsule.id}
              capsule={capsule}
              onUnlockReached={fetchCapsules}
            />
          ))}
        </div>
      )}
    </div>
  );
};
