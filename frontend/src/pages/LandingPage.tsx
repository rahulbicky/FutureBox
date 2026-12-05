import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cloud,
  Clock,
  Database,
  Lock,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { CapsuleDomeIllustration, FutureBoxLogo } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#080F24] text-[#F8FAFC] relative overflow-hidden">
      {/* Background Gradients */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#8B5CF6]/15 rounded-full blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-[420px] h-[420px] bg-[#22D3EE]/12 rounded-full blur-[120px]" />

      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between relative z-10">
        <Link to="/" className="flex items-center gap-3">
          <FutureBoxLogo size={36} />
          <span className="text-xl font-bold tracking-tight">
            Future<span className="text-[#8B5CF6]">Box</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
            >
              Open Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium text-[#CBD5E1] hover:text-white border border-white/10 hover:border-white/25 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 text-xs font-medium text-[#C4B5FD] mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
            Cloud-Based Digital Time Capsule
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
            Preserve today.{' '}
            <span className="text-gradient-cyan block sm:inline">Unlock tomorrow.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#94A3B8] max-w-xl leading-relaxed">
            Seal personal letters, college memories, photos, and future goals inside private,
            server-locked cloud capsules. Your content remains strictly inaccessible until your
            chosen future date and time arrives.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={user ? '/create' : '/register'}
              className="btn-gradient px-7 py-3.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 shadow-glow-purple"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={user ? '/dashboard' : '/login'}
              className="px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#151F38] border border-white/15 hover:border-[#8B5CF6]/50 transition"
            >
              {user ? 'Go to Dashboard' : 'Login to Vault'}
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center"
        >
          <div className="glass-card rounded-3xl p-8 sm:p-10 relative max-w-md w-full flex flex-col items-center text-center shadow-glow-purple">
            <CapsuleDomeIllustration variant="lock" className="w-56 h-56" />
            <div className="mt-4 w-full rounded-2xl bg-[#0D162B]/90 border border-white/10 p-4">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Sealed Capsule Preview</span>
                <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/40">
                  Locked
                </span>
              </div>
              <div className="mt-2 font-semibold text-white text-left">
                Graduation Time Capsule
              </div>
              <div className="mt-1 text-xs text-[#22D3EE] text-left font-mono">
                365d : 12h : 45m : 10s remaining
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold">How FutureBox Works</h2>
          <p className="text-sm sm:text-base text-[#94A3B8] mt-2">
            Three simple steps backed by server-enforced time validation and private storage.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Compose & Attach',
              desc: 'Write a letter to your future self, pick a category, and attach a photo or document.',
              icon: UploadCloud,
            },
            {
              step: '02',
              title: 'Seal with UTC Timestamp',
              desc: 'Choose an exact future unlock date and time. Once sealed, content cannot be altered or peeked.',
              icon: Lock,
            },
            {
              step: '03',
              title: 'Unlock Automatically',
              desc: 'When server time reaches your unlock date, your capsule opens with your preserved memories.',
              icon: Clock,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="glass-card glass-card-hover rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 flex items-center justify-center text-[#22D3EE]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs text-[#94A3B8]">STEP {item.step}</span>
                </div>
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cloud Architecture Overview */}
      <section className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="glass-card rounded-3xl p-8 sm:p-10 grid lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-3">
              <Cloud className="w-4 h-4" /> Cloud Architecture
            </div>
            <h2 className="text-2xl font-bold text-white">Built for Local & Cloud</h2>
            <p className="text-sm text-[#94A3B8] mt-3 leading-relaxed">
              Runs out-of-the-box locally with SQLite and private server storage, and switches
              cleanly to AWS EC2 + S3 or Render + Supabase via environment variables.
            </p>
          </div>

          <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
            {[
              {
                title: 'Backend-Enforced Lock',
                desc: 'Locked API responses strip private messages and block attachment downloads until server UTC time passes unlock_at.',
                icon: ShieldCheck,
              },
              {
                title: 'AWS EC2 + S3 Ready',
                desc: 'Boto3 S3 adapter with IAM role support, AES-256 server-side encryption, and short-lived presigned URLs.',
                icon: Cloud,
              },
              {
                title: 'PostgreSQL & SQLite',
                desc: 'SQLAlchemy ORM supports zero-config SQLite locally and managed PostgreSQL on Supabase or RDS.',
                icon: Database,
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-[#0D162B]/80 border border-white/10 p-5"
                >
                  <Icon className="w-5 h-5 text-[#8B5CF6] mb-3" />
                  <h4 className="font-semibold text-sm text-white">{feat.title}</h4>
                  <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-[#94A3B8] relative z-10">
        FutureBox — Cloud-Based Digital Time Capsule • Preserve today. Unlock tomorrow.
      </footer>
    </div>
  );
};
