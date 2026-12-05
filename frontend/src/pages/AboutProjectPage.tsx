import React from 'react';
import { Cloud, Cpu, Database, Info, Lock, Server, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AboutProjectPage: React.FC = () => {
  const { systemInfo } = useAuth();

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <Info className="w-6 h-6 text-[#22D3EE]" />
          About FutureBox
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          Academic Cloud Computing Project — Architecture, Security, and Deployment Overview
        </p>
      </div>

      {/* Current Running Mode Banner (Honest Runtime Disclosure) */}
      <div className="glass-card rounded-2xl p-5 border-[#22D3EE]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            Current Active Deployment &amp; Storage Mode
          </div>
          <div className="text-base font-bold text-white mt-1">
            {systemInfo?.storage_label || 'Local Server Storage'} •{' '}
            {systemInfo?.database_engine || 'SQLite'} ({systemInfo?.environment || 'development'})
          </div>
          <p className="text-xs text-[#94A3B8] mt-1">
            {systemInfo?.storage_provider === 's3'
              ? 'Connected to AWS S3 private object storage via Boto3.'
              : systemInfo?.storage_provider === 'supabase'
              ? 'Connected to Supabase private object storage.'
              : 'Currently running locally without external cloud credentials. AWS EC2 + S3 and Render + Supabase adapters are implemented and configurable via environment variables.'}
          </p>
        </div>
      </div>

      {/* Objective & Tech Stack */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Cpu className="w-4 h-4 text-[#8B5CF6]" />
            Project Objective
          </div>
          <p className="text-sm text-[#CBD5E1] leading-relaxed">
            FutureBox enables users to preserve personal letters, photos, and goals inside digital
            time capsules that stay logically sealed on the server until a chosen future UTC
            timestamp. The system demonstrates real-world cloud computing patterns: compute hosting
            (AWS EC2), private object storage (AWS S3), relational persistence (SQLite /
            PostgreSQL), and stateless JWT authentication.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Database className="w-4 h-4 text-[#22D3EE]" />
            Technology Stack
          </div>
          <ul className="text-sm text-[#CBD5E1] space-y-1.5">
            <li>
              <strong className="text-white">Frontend:</strong> React 18, TypeScript, Vite, Tailwind
              CSS, Framer Motion, Lucide Icons
            </li>
            <li>
              <strong className="text-white">Backend:</strong> Python Flask, Flask-SQLAlchemy, PyJWT,
              Werkzeug, Gunicorn
            </li>
            <li>
              <strong className="text-white">Database:</strong> SQLite (local) / PostgreSQL
              (production &amp; Supabase)
            </li>
            <li>
              <strong className="text-white">Storage Adapters:</strong> Local Private Directory, AWS
              S3 (Boto3), Supabase Storage
            </li>
          </ul>
        </div>
      </div>

      {/* Cloud Architecture Diagram (Visual Block) */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <Cloud className="w-4 h-4 text-[#8B5CF6]" />
          Cloud Architecture Overview
        </div>
        <div className="grid sm:grid-cols-4 gap-3 text-center text-xs">
          <div className="rounded-2xl bg-[#0D162B] border border-white/10 p-4">
            <div className="font-semibold text-white">1. React SPA</div>
            <div className="text-[#94A3B8] mt-1">Browser Client + JWT Token + Live Countdown</div>
          </div>
          <div className="rounded-2xl bg-[#0D162B] border border-[#8B5CF6]/30 p-4">
            <div className="font-semibold text-[#C4B5FD]">2. Nginx + Gunicorn</div>
            <div className="text-[#94A3B8] mt-1">AWS EC2 / Render Compute Tier</div>
          </div>
          <div className="rounded-2xl bg-[#0D162B] border border-[#22D3EE]/30 p-4">
            <div className="font-semibold text-[#22D3EE]">3. Flask REST API</div>
            <div className="text-[#94A3B8] mt-1">UTC Unlock Guard &amp; Ownership Enforcement</div>
          </div>
          <div className="rounded-2xl bg-[#0D162B] border border-[#34D399]/30 p-4">
            <div className="font-semibold text-[#34D399]">4. Private Storage</div>
            <div className="text-[#94A3B8] mt-1">Local / AWS S3 (Presigned URLs) / Supabase</div>
          </div>
        </div>
      </div>

      {/* AWS & Security */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Server className="w-4 h-4 text-[#FBBF24]" />
            AWS EC2 &amp; S3 Integration
          </div>
          <p className="text-sm text-[#CBD5E1] leading-relaxed">
            In AWS mode, the Flask + React application runs on an <strong>AWS EC2</strong> virtual
            machine behind Nginx and Gunicorn using an <strong>IAM Role</strong> (no hardcoded AWS
            keys). Uploaded files are stored in a private <strong>AWS S3</strong> bucket with AES-256
            encryption and served via 120-second presigned URLs only after ownership and unlock
            verification.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <ShieldCheck className="w-4 h-4 text-[#34D399]" />
            Security Implementation
          </div>
          <ul className="text-sm text-[#CBD5E1] space-y-1.5">
            <li className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
              Server UTC time determines lock status; changing the browser clock cannot unlock
              capsules.
            </li>
            <li className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
              Locked API responses omit private messages and attachment references completely.
            </li>
            <li className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
              Strict ownership checks, Werkzeug password hashing, JWT expiration, and path traversal
              protection.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
