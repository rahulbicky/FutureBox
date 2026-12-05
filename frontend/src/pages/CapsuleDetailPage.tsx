import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Lock,
  LockOpen,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import api, { getStoredToken } from '../services/api';
import type { Capsule } from '../types';
import { CapsuleDomeIllustration } from '../components/Illustrations';
import { CountdownTimer } from '../components/CountdownTimer';
import { formatLocalDateTime } from '../utils/time';

export const CapsuleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [capsule, setCapsule] = useState<Capsule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);

  const loadCapsule = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.get<{ capsule: Capsule }>(`/capsules/${id}`);
      setCapsule(res.data.capsule);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Unable to load this time capsule.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCapsule();
  }, [loadCapsule]);

  // Fetch attachment preview/URL only when unlocked
  useEffect(() => {
    let objectUrl: string | null = null;
    const loadAttachment = async () => {
      if (!capsule || capsule.is_locked || !capsule.has_attachment) return;
      try {
        const res = await api.get(`/capsules/${capsule.id}/attachment`, {
          responseType: 'blob',
        });
        // Check if backend returned JSON signed URL (S3 / Supabase mode)
        if (res.data instanceof Blob && res.data.type === 'application/json') {
          const text = await res.data.text();
          const parsed = JSON.parse(text);
          if (parsed.signed_url) {
            setAttachmentUrl(parsed.signed_url);
            return;
          }
        }
        objectUrl = URL.createObjectURL(res.data);
        setAttachmentUrl(objectUrl);
      } catch {
        // Ignore if attachment preview fails
      }
    };
    loadAttachment();
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [capsule]);

  const handleDownloadAttachment = async () => {
    if (!capsule) return;
    try {
      const res = await api.get(`/capsules/${capsule.id}/attachment?download=true`, {
        responseType: 'blob',
      });
      if (res.data instanceof Blob && res.data.type === 'application/json') {
        const text = await res.data.text();
        const parsed = JSON.parse(text);
        if (parsed.signed_url) {
          window.open(parsed.signed_url, '_blank', 'noopener,noreferrer');
          return;
        }
      }
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = capsule.attachment_name || 'capsule-attachment';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      const token = getStoredToken();
      window.open(
        `/api/capsules/${capsule.id}/attachment?download=true&token=${encodeURIComponent(
          token || ''
        )}`,
        '_blank'
      );
    }
  };

  const handleDelete = async () => {
    if (!capsule) return;
    setDeleting(true);
    try {
      await api.delete(`/capsules/${capsule.id}`);
      navigate('/capsules');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete capsule.');
      setDeleting(false);
      setShowDelete(false);
    }
  };

  if (loading) {
    return <div className="h-72 rounded-3xl bg-[#151F38]/70 animate-pulse" />;
  }

  if (error || !capsule) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-lg mx-auto mt-10">
        <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-white">Capsule Unavailable</h2>
        <p className="text-sm text-[#94A3B8] mt-2">{error || 'Capsule not found.'}</p>
        <button
          onClick={() => navigate('/capsules')}
          className="mt-6 px-5 py-2.5 rounded-xl bg-[#151F38] border border-white/15 text-sm text-white hover:border-[#8B5CF6]"
        >
          Back to My Capsules
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <button
          onClick={() => setShowDelete(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete Capsule
        </button>
      </div>

      {capsule.is_locked ? (
        /* LOCKED VIEW */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 sm:p-10 text-center space-y-6 border-[#8B5CF6]/35 shadow-glow-purple"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-xs font-semibold text-[#C4B5FD]">
            <Lock className="w-3.5 h-3.5" />
            Sealed &amp; Protected
          </div>

          <div className="flex justify-center">
            <CapsuleDomeIllustration variant="lock" className="w-48 h-48" />
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{capsule.title}</h1>
            <p className="text-sm text-[#94A3B8] mt-2 max-w-md mx-auto">
              This capsule is securely sealed by the server. Its message and attachments remain
              hidden until the server UTC unlock time is reached.
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <CountdownTimer
              unlockAt={capsule.unlock_at}
              serverTime={capsule.server_time}
              variant="boxes"
              onReachZero={() => {
                // Re-query server to verify unlock using trusted server time
                window.setTimeout(async () => {
                  try {
                    const res = await api.get<{ capsule: Capsule }>(`/capsules/${capsule.id}`);
                    setCapsule(res.data.capsule);
                    if (res.data.capsule.is_locked) {
                      window.setTimeout(loadCapsule, 2000);
                    }
                  } catch {
                    loadCapsule();
                  }
                }, 1000);
              }}
            />
          </div>

          <div className="pt-4 border-t border-white/10 grid sm:grid-cols-3 gap-4 text-xs text-[#94A3B8] max-w-xl mx-auto">
            <div>
              <div className="text-[#64748B]">Category</div>
              <div className="text-white font-medium mt-0.5">{capsule.category}</div>
            </div>
            <div>
              <div className="text-[#64748B]">Sealed On</div>
              <div className="text-white font-medium mt-0.5">
                {formatLocalDateTime(capsule.created_at)}
              </div>
            </div>
            <div>
              <div className="text-[#64748B]">Unlocks On</div>
              <div className="text-[#22D3EE] font-medium mt-0.5">
                {formatLocalDateTime(capsule.unlock_at)}
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        /* UNLOCKED VIEW */
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="glass-card rounded-3xl p-7 sm:p-10 space-y-6 border-[#34D399]/40 shadow-glow-emerald"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#34D399]/15 border border-[#34D399]/40 text-xs font-semibold text-[#34D399]">
              <LockOpen className="w-3.5 h-3.5" />
              Capsule Unlocked
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#22D3EE]">
              <Sparkles className="w-4 h-4" />
              {capsule.category}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{capsule.title}</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#8B5CF6]" />
                Sealed: {formatLocalDateTime(capsule.created_at)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#34D399]" />
                Unlocked: {formatLocalDateTime(capsule.unlock_at)}
              </span>
            </div>
          </div>

          {/* Preserved Message */}
          <div className="rounded-2xl bg-[#0D162B]/90 border border-white/10 p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-3">
              Preserved Message
            </div>
            <p className="text-base text-[#F8FAFC] whitespace-pre-wrap leading-relaxed">
              {capsule.message}
            </p>
          </div>

          {/* Attachment */}
          {capsule.has_attachment && (
            <div className="rounded-2xl bg-[#0D162B]/90 border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#22D3EE]" />
                  <span className="text-sm font-medium text-white">
                    {capsule.attachment_name || 'Attached Memory'}
                  </span>
                </div>
                <button
                  onClick={handleDownloadAttachment}
                  className="btn-gradient px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>

              {attachmentUrl && capsule.attachment_mime?.startsWith('image/') && (
                <div className="rounded-xl overflow-hidden border border-white/10 bg-[#080F24]">
                  <img
                    src={attachmentUrl}
                    alt={capsule.attachment_name || 'Capsule photo'}
                    className="max-h-96 w-auto mx-auto object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* Delete Confirmation Modal */}
      {showDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 max-w-md w-full border-rose-500/40">
            <h3 className="text-lg font-bold text-white">Delete Time Capsule?</h3>
            <p className="text-sm text-[#94A3B8] mt-2">
              This will permanently remove <strong className="text-white">{capsule.title}</strong>{' '}
              and any attached file. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDelete(false)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-[#151F38] border border-white/10 text-sm text-[#CBD5E1]"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
