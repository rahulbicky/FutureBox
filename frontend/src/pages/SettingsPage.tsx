import React, { useState } from 'react';
import { Cloud, KeyRound, Save, Settings as SettingsIcon, User as UserIcon } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const { user, systemInfo, refreshUser } = useAuth();

  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [emailReminders, setEmailReminders] = useState(
    user?.preferences?.email_reminders ?? true
  );
  const [compactView, setCompactView] = useState(user?.preferences?.compact_view ?? false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      await api.put('/profile', {
        display_name: displayName.trim(),
        preferences: {
          email_reminders: emailReminders,
          compact_view: compactView,
        },
      });
      await refreshUser();
      setProfileMsg('Profile and preferences saved.');
    } catch (err: any) {
      setProfileErr(err.response?.data?.error || 'Failed to update profile.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      await api.put('/profile/password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg('Password updated successfully.');
    } catch (err: any) {
      setPwErr(err.response?.data?.error || 'Failed to change password.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <SettingsIcon className="w-6 h-6 text-[#8B5CF6]" />
          Settings
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          Manage your account profile, security credentials, and view active storage configuration.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <UserIcon className="w-4 h-4 text-[#22D3EE]" />
            Profile &amp; Preferences
          </div>

          {profileMsg && (
            <div className="rounded-xl bg-[#34D399]/15 border border-[#34D399]/40 px-3 py-2 text-xs text-[#34D399]">
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
              {profileErr}
            </div>
          )}

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Email Address</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full rounded-xl bg-[#0D162B]/60 border border-white/10 px-3.5 py-2.5 text-sm text-[#94A3B8]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2.5 text-sm text-white"
              required
            />
          </div>

          <label className="flex items-center justify-between pt-2 cursor-pointer">
            <span className="text-sm text-[#E2E8F0]">Unlock reminders</span>
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(e) => setEmailReminders(e.target.checked)}
              className="accent-[#8B5CF6] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-[#E2E8F0]">Compact dashboard cards</span>
            <input
              type="checkbox"
              checked={compactView}
              onChange={(e) => setCompactView(e.target.checked)}
              className="accent-[#8B5CF6] w-4 h-4"
            />
          </label>

          <button
            type="submit"
            className="btn-gradient w-full py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </form>

        {/* Password Form */}
        <form onSubmit={handleChangePassword} className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <KeyRound className="w-4 h-4 text-[#A78BFA]" />
            Change Password
          </div>

          {pwMsg && (
            <div className="rounded-xl bg-[#34D399]/15 border border-[#34D399]/40 px-3 py-2 text-xs text-[#34D399]">
              {pwMsg}
            </div>
          )}
          {pwErr && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
              {pwErr}
            </div>
          )}

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2.5 text-sm text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-2.5 text-sm text-white"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#151F38] border border-[#8B5CF6]/40 hover:bg-[#8B5CF6]/20 text-sm font-semibold text-white transition"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* System & Storage Info */}
      <div className="glass-card rounded-3xl p-6">
        <div className="flex items-center gap-2 text-base font-semibold text-white mb-4">
          <Cloud className="w-4 h-4 text-[#22D3EE]" />
          Active Runtime &amp; Storage Mode
        </div>

        <div className="grid sm:grid-cols-4 gap-4 text-xs">
          <div className="rounded-xl bg-[#0D162B] border border-white/10 p-3.5">
            <div className="text-[#64748B]">Environment</div>
            <div className="text-white font-semibold mt-1 uppercase">
              {systemInfo?.environment || 'development'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0D162B] border border-white/10 p-3.5">
            <div className="text-[#64748B]">Storage Provider</div>
            <div className="text-[#22D3EE] font-semibold mt-1">
              {systemInfo?.storage_label || 'Local Server Storage'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0D162B] border border-white/10 p-3.5">
            <div className="text-[#64748B]">Database Engine</div>
            <div className="text-white font-semibold mt-1">
              {systemInfo?.database_engine || 'SQLite'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0D162B] border border-white/10 p-3.5">
            <div className="text-[#64748B]">Max Upload Size</div>
            <div className="text-white font-semibold mt-1">
              {systemInfo?.max_upload_size_mb || 5} MB
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
