import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Cloud,
  Info,
  Layers,
  LayoutDashboard,
  LockOpen,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  X,
} from 'lucide-react';
import api from '../services/api';
import type { Capsule } from '../types';
import { useAuth } from '../context/AuthContext';
import { CapsuleDomeIllustration, FutureBoxLogo } from '../components/Illustrations';
import { formatLocalDateTime, getInitials } from '../utils/time';

export const DashboardLayout: React.FC = () => {
  const { user, logout, systemInfo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unlockedCapsules, setUnlockedCapsules] = useState<Capsule[]>([]);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const seenStorageKey = user ? `futurebox_seen_unlocks_${user.id}` : 'futurebox_seen_unlocks';

  useEffect(() => {
    try {
      const raw = localStorage.getItem(seenStorageKey);
      setSeenIds(raw ? JSON.parse(raw) : []);
    } catch {
      setSeenIds([]);
    }
  }, [seenStorageKey]);

  const fetchUnlockedNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get<{ capsules: Capsule[] }>('/capsules', {
        params: { status: 'unlocked', sort: 'unlock_desc' },
      });
      setUnlockedCapsules(res.data.capsules || []);
    } catch {
      // Non-blocking
    }
  }, [user]);

  useEffect(() => {
    fetchUnlockedNotifications();
  }, [fetchUnlockedNotifications, location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = unlockedCapsules.filter((c) => !seenIds.includes(c.id)).length;

  const markAllRead = () => {
    const allIds = unlockedCapsules.map((c) => c.id);
    setSeenIds(allIds);
    localStorage.setItem(seenStorageKey, JSON.stringify(allIds));
  };

  const handleOpenNotification = (capsuleId: string) => {
    if (!seenIds.includes(capsuleId)) {
      const next = [...seenIds, capsuleId];
      setSeenIds(next);
      localStorage.setItem(seenStorageKey, JSON.stringify(next));
    }
    setNotifOpen(false);
    navigate(`/capsules/${capsuleId}`);
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/create', label: 'Create Capsule', icon: PlusCircle },
    { to: '/capsules', label: 'My Capsules', icon: Layers },
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/about', label: 'About Project', icon: Info },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const storageBadgeTitle =
    systemInfo?.storage_provider === 's3'
      ? 'AWS S3 Storage'
      : systemInfo?.storage_provider === 'supabase'
      ? 'Supabase Storage'
      : 'Local Storage Mode';

  const storageBadgeSub =
    systemInfo?.storage_provider === 's3'
      ? 'EC2 + S3 Configured'
      : systemInfo?.storage_provider === 'supabase'
      ? 'Render + Supabase'
      : `${systemInfo?.database_engine || 'SQLite'} • Private Dir`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0D162B] border-r border-white/10 px-4 py-6 relative overflow-hidden">
      {/* Subtle bottom glow */}
      <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-[#8B5CF6]/15 blur-3xl" />

      {/* Brand */}
      <NavLink to="/dashboard" className="flex items-center gap-3 px-2 mb-8">
        <FutureBoxLogo size={38} />
        <div>
          <div className="text-xl font-bold tracking-tight">
            <span className="text-white">Future</span>
            <span className="text-[#8B5CF6]">Box</span>
          </div>
          <div className="text-[11px] text-[#94A3B8]">Cloud-Based Digital Time Capsule</div>
        </div>
      </NavLink>

      {/* Navigation */}
      <nav className="space-y-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-glow-purple'
                    : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#94A3B8] hover:text-rose-300 hover:bg-rose-500/10 transition-all mt-2"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </nav>

      {/* Decorative Mini Capsule */}
      <div className="hidden lg:flex justify-center my-3 opacity-85 pointer-events-none">
        <CapsuleDomeIllustration variant="letter" className="w-28 h-28" />
      </div>

      {/* Active Storage / Cloud Status Pill */}
      <div className="mt-auto rounded-xl bg-[#151F38]/90 border border-white/10 px-3.5 py-3 flex items-center gap-3 relative z-10">
        <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 flex items-center justify-center text-[#22D3EE]">
          <Cloud className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-white truncate">{storageBadgeTitle}</div>
          <div className="text-[11px] text-[#94A3B8] truncate">{storageBadgeSub}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080F24] text-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-[#94A3B8] hover:text-white z-20"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 border-b border-white/10 bg-[#080F24]/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/5"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden md:block text-xs text-[#94A3B8]">
            Preserve today. <span className="text-[#22D3EE]">Unlock tomorrow.</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-full bg-[#151F38] border border-white/10 text-[#94A3B8] hover:text-white hover:border-[#8B5CF6]/40 transition"
                title="Unlocked capsule notifications"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#34D399] text-[#080F24] text-[10px] font-bold flex items-center justify-center shadow-glow-emerald">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2.5 w-80 max-w-[90vw] rounded-2xl bg-[#0D162B] border border-[#8B5CF6]/35 shadow-glow-purple p-3 z-50">
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-white/10">
                    <span className="text-xs font-semibold text-white">
                      Unlocked Capsules ({unlockedCapsules.length})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-[11px] text-[#22D3EE] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>

                  <div className="mt-2 max-h-64 overflow-y-auto space-y-1.5">
                    {unlockedCapsules.length === 0 ? (
                      <div className="px-3 py-5 text-center text-xs text-[#94A3B8]">
                        No unlocked capsules yet. You&apos;ll see them here once their unlock time arrives.
                      </div>
                    ) : (
                      unlockedCapsules.slice(0, 6).map((cap) => {
                        const isUnread = !seenIds.includes(cap.id);
                        return (
                          <button
                            key={cap.id}
                            onClick={() => handleOpenNotification(cap.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl border transition flex items-start gap-2.5 ${
                              isUnread
                                ? 'bg-[#34D399]/10 border-[#34D399]/30 hover:bg-[#34D399]/15'
                                : 'bg-[#151F38]/70 border-white/5 hover:border-white/20'
                            }`}
                          >
                            <LockOpen className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-white break-words">
                                {cap.title}
                              </div>
                              <div className="text-[11px] text-[#94A3B8] mt-0.5">
                                Unlocked {formatLocalDateTime(cap.unlock_at)}
                              </div>
                            </div>
                            {isUnread && (
                              <span className="w-2 h-2 rounded-full bg-[#34D399] shrink-0 mt-1.5" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => navigate('/settings')}
              className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full bg-[#151F38]/80 border border-white/10 hover:border-[#8B5CF6]/40 transition"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center text-xs font-bold text-white">
                {getInitials(user?.display_name || 'User')}
              </div>
              <span className="text-sm font-medium text-[#F8FAFC] hidden sm:inline">
                {user?.display_name || 'User'}
              </span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
