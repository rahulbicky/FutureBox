import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Image as ImageIcon,
  Lock,
  PenLine,
  PlusSquare,
  Tag,
  UploadCloud,
  X,
} from 'lucide-react';
import api from '../services/api';
import { CAPSULE_CATEGORIES, type CapsuleCategory } from '../types';
import { CapsuleDomeIllustration } from '../components/Illustrations';
import { CountdownTimer } from '../components/CountdownTimer';
import {
  dateTo12hParts,
  formatLocalDate,
  formatLocalDateTime,
  getLocalTimezoneLabel,
  pad2,
  parts12hToDate,
  type Local12hParts,
} from '../utils/time';

const MAX_MESSAGE_LEN = 2000;

const QUICK_PRESETS = [
  { label: '2 minutes', minutes: 2 },
  { label: '5 minutes', minutes: 5 },
  { label: '1 hour', minutes: 60 },
  { label: '1 day', minutes: 1440 },
];

export const CreateCapsulePage: React.FC = () => {
  const navigate = useNavigate();

  // Default unlock date: 1 year from today at 09:00 AM local time
  const defaultParts = useMemo<Local12hParts>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    d.setHours(9, 0, 0, 0);
    return dateTo12hParts(d);
  }, []);

  const localTimezone = useMemo(() => getLocalTimezoneLabel(), []);
  const minDateStr = useMemo(() => dateTo12hParts(new Date()).date, []);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<CapsuleCategory>('Personal');
  const [unlockParts, setUnlockParts] = useState<Local12hParts>(defaultParts);
  const [activePreset, setActivePreset] = useState<number | null>(null);
  const [isPrivate, setIsPrivate] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sealedSuccess, setSealedSuccess] = useState(false);

  const handleFileSelect = (selected: File | null) => {
    setError('');
    if (!selected) return;

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'application/pdf',
      'text/plain',
    ];
    if (!allowed.includes(selected.type)) {
      setError('Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, PDF, TXT.');
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('File exceeds the 5 MB size limit.');
      return;
    }

    setFile(selected);
    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
  };

  const unlockIso = useMemo(() => {
    const parsed = parts12hToDate(unlockParts);
    return !parsed || Number.isNaN(parsed.getTime())
      ? new Date(Date.now() + 86400000).toISOString()
      : parsed.toISOString();
  }, [unlockParts]);

  const applyQuickPreset = (minutes: number) => {
    const target = new Date(Date.now() + minutes * 60 * 1000);
    setUnlockParts(dateTo12hParts(target));
    setActivePreset(minutes);
    setError('');
  };

  const validateBeforeConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 2) {
      setError('Please enter a capsule title (at least 2 characters).');
      return;
    }
    if (!message.trim()) {
      setError('Please write a message for your future self.');
      return;
    }
    const target = parts12hToDate(unlockParts);
    if (!target || Number.isNaN(target.getTime()) || target.getTime() <= Date.now()) {
      setError('Unlock date and time must be in the future.');
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmSeal = async () => {
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('message', message.trim());
      formData.append('category', category);
      formData.append('unlock_at', unlockIso);
      formData.append('is_private', String(isPrivate));
      if (file) {
        formData.append('attachment', file);
      }

      await api.post('/capsules', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setShowConfirm(false);
      setSealedSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err: any) {
      setShowConfirm(false);
      setError(err.response?.data?.error || 'Failed to seal capsule. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (sealedSuccess) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card rounded-3xl p-10 text-center max-w-md w-full shadow-glow-purple"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#34D399]/20 border border-[#34D399]/40 flex items-center justify-center mx-auto text-[#34D399] mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">Time Capsule Sealed!</h2>
          <p className="text-sm text-[#94A3B8] mt-2">
            Your capsule <strong className="text-white">{title}</strong> is safely locked until{' '}
            <span className="text-[#22D3EE]">{formatLocalDate(unlockIso)}</span>.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[#A78BFA]">
            <PlusSquare className="w-5 h-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Create a New <span className="text-gradient-purple">Time Capsule</span>
          </h1>
        </div>
        <p className="text-sm text-[#94A3B8] mt-1.5 ml-12">
          Write a message, add a memory, set a future date, and seal it for the future.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* 2-Column Layout matching reference */}
      <div className="grid lg:grid-cols-12 gap-7 items-start">
        {/* Left Form */}
        <form
          onSubmit={validateBeforeConfirm}
          className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-7 space-y-5"
        >
          {/* Capsule Title */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0] mb-2">
              <FileText className="w-4 h-4 text-[#A78BFA]" />
              Capsule Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="e.g. My 5-Year Letter, College Memories, Future Me..."
              className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-4 py-3 text-sm text-white placeholder-[#64748B]"
              required
            />
          </div>

          {/* Message */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0] mb-2">
              <PenLine className="w-4 h-4 text-[#A78BFA]" />
              Your Message
            </label>
            <div className="relative">
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE_LEN))}
                placeholder="Write a message to your future self..."
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-4 py-3 text-sm text-white placeholder-[#64748B] resize-none"
                required
              />
              <span className="absolute bottom-2.5 right-3 text-[11px] text-[#64748B] font-mono">
                {message.length} / {MAX_MESSAGE_LEN}
              </span>
            </div>
          </div>

          {/* Category + Unlock Date Row */}
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0] mb-2">
                <Tag className="w-4 h-4 text-[#A78BFA]" />
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CapsuleCategory)}
                className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-3 text-sm text-white"
              >
                {CAPSULE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0]">
                  <Calendar className="w-4 h-4 text-[#A78BFA]" />
                  Unlock Date &amp; Time (12-Hour)
                </label>
                <span className="text-[11px] text-[#22D3EE] font-medium">
                  {localTimezone}
                </span>
              </div>

              {/* Quick Unlock Presets */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[11px] text-[#94A3B8]">Quick unlock:</span>
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => applyQuickPreset(preset.minutes)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                      activePreset === preset.minutes
                        ? 'bg-[#8B5CF6]/25 border-[#8B5CF6] text-white'
                        : 'bg-[#0D162B] border-white/10 text-[#CBD5E1] hover:border-[#8B5CF6]/50 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Date + 12h AM/PM Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-5">
                  <input
                    type="date"
                    min={minDateStr}
                    value={unlockParts.date}
                    onChange={(e) => {
                      setActivePreset(null);
                      setUnlockParts((p) => ({ ...p, date: e.target.value }));
                    }}
                    className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-3.5 py-3 text-sm text-white"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <select
                    aria-label="Unlock Hour"
                    value={unlockParts.hour12}
                    onChange={(e) => {
                      setActivePreset(null);
                      setUnlockParts((p) => ({ ...p, hour12: Number(e.target.value) }));
                    }}
                    className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-2.5 py-3 text-sm text-white text-center"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                      <option key={h} value={h}>
                        {pad2(h)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <select
                    aria-label="Unlock Minute"
                    value={unlockParts.minute}
                    onChange={(e) => {
                      setActivePreset(null);
                      setUnlockParts((p) => ({ ...p, minute: Number(e.target.value) }));
                    }}
                    className="w-full rounded-xl bg-[#0D162B] border border-white/10 focus:border-[#8B5CF6] focus:outline-none px-2.5 py-3 text-sm text-white text-center"
                  >
                    {Array.from({ length: 60 }, (_, m) => m).map((m) => (
                      <option key={m} value={m}>
                        {pad2(m)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3 grid grid-cols-2 rounded-xl bg-[#0D162B] border border-white/10 p-1">
                  {(['AM', 'PM'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => {
                        setActivePreset(null);
                        setUnlockParts((p) => ({ ...p, ampm: period }));
                      }}
                      className={`rounded-lg text-xs font-semibold py-2 transition ${
                        unlockParts.ampm === period
                          ? 'bg-[#8B5CF6] text-white'
                          : 'text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Drag & Drop Photo / Attachment */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0] mb-2">
              <ImageIcon className="w-4 h-4 text-[#A78BFA]" />
              Upload Photo or Attachment (Optional)
            </label>

            {!file ? (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const dropped = e.dataTransfer.files?.[0] || null;
                  handleFileSelect(dropped);
                }}
                className={`block rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition ${
                  dragOver
                    ? 'border-[#22D3EE] bg-[#22D3EE]/10'
                    : 'border-white/15 bg-[#0D162B]/60 hover:border-[#8B5CF6]/50'
                }`}
              >
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                />
                <UploadCloud className="w-8 h-8 text-[#A78BFA] mx-auto mb-2" />
                <div className="text-sm font-medium text-white">
                  Drag &amp; drop a photo here
                </div>
                <div className="text-xs text-[#94A3B8] mt-0.5">or click to browse</div>
                <div className="text-[11px] text-[#64748B] mt-2">
                  Supports: JPG, PNG, JPEG, WEBP, PDF, TXT (Max 5 MB)
                </div>
              </label>
            ) : (
              <div className="rounded-2xl bg-[#0D162B] border border-[#8B5CF6]/35 p-4 flex items-center gap-4">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Attachment preview"
                    className="w-16 h-16 rounded-xl object-cover border border-white/10"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#151F38] flex items-center justify-center text-[#22D3EE]">
                    <FileText className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-white truncate">{file.name}</div>
                  <div className="text-xs text-[#94A3B8]">
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  className="p-2 rounded-lg text-[#94A3B8] hover:text-rose-300 hover:bg-rose-500/10"
                  aria-label="Remove attachment"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Keep Private Toggle */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4 text-[#94A3B8]" />
              <div>
                <div className="text-sm font-medium text-white">Keep capsule private</div>
                <div className="text-xs text-[#94A3B8]">
                  Only you can open and view this capsule.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`w-12 h-6 rounded-full transition relative ${
                isPrivate ? 'bg-[#8B5CF6]' : 'bg-[#1E2949]'
              }`}
              aria-label="Toggle privacy"
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                  isPrivate ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-gradient w-full py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-glow-purple"
          >
            <Lock className="w-4 h-4" />
            Seal Capsule
          </button>
        </form>

        {/* Right Column: Dome Illustration + Live Capsule Preview */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex justify-center py-2">
            <CapsuleDomeIllustration variant="lock" className="w-48 h-48" />
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Eye className="w-4 h-4 text-[#22D3EE]" />
              Capsule Preview
            </div>

            <div className="rounded-2xl bg-[#0D162B]/85 border border-white/10 p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#1E2949] border border-[#8B5CF6]/35 flex items-center justify-center text-[#A78BFA] shrink-0 overflow-hidden">
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white truncate">
                    {title.trim() || 'My Future Self'}
                  </span>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/40">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                </div>
                <div className="text-xs text-[#94A3B8] mt-1">
                  Sealed on: <span className="text-[#E2E8F0]">{formatLocalDate(new Date().toISOString())}</span>
                </div>
                <div className="text-xs text-[#94A3B8] mt-0.5">
                  Unlocks on:{' '}
                  <span className="text-[#C4B5FD] font-medium">{formatLocalDateTime(unlockIso)}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-center gap-2 text-xs text-[#94A3B8] mb-3">
                <Clock className="w-3.5 h-3.5 text-[#22D3EE]" />
                Time Remaining to Unlock
              </div>
              <CountdownTimer unlockAt={unlockIso} variant="boxes" />
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 sm:p-7 max-w-md w-full border-[#8B5CF6]/40 shadow-glow-purple">
            <h3 className="text-lg font-bold text-white">Confirm Sealing Capsule</h3>
            <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">
              Once sealed, <strong className="text-white">{title}</strong> cannot be edited or
              opened until <span className="text-[#22D3EE]">{formatLocalDate(unlockIso)}</span>.
              Are you ready to lock it?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl bg-[#151F38] border border-white/10 text-sm text-[#CBD5E1] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSeal}
                disabled={submitting}
                className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
              >
                {submitting ? 'Sealing...' : 'Yes, Seal Forever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
