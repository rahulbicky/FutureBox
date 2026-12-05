export type CapsuleCategory =
  | 'Personal'
  | 'College Memories'
  | 'Future Goals'
  | 'Family'
  | 'Friendship'
  | 'Other';

export const CAPSULE_CATEGORIES: CapsuleCategory[] = [
  'Personal',
  'College Memories',
  'Future Goals',
  'Family',
  'Friendship',
  'Other',
];

export interface UserPreferences {
  email_reminders: boolean;
  compact_view: boolean;
}

export interface User {
  id: string;
  display_name: string;
  email: string;
  preferences: UserPreferences;
  created_at: string;
}

export interface Capsule {
  id: string;
  user_id: string;
  title: string;
  category: CapsuleCategory;
  is_private: boolean;
  has_attachment: boolean;
  created_at: string;
  unlock_at: string;
  server_time: string;
  status: 'locked' | 'unlocked';
  is_locked: boolean;
  time_remaining_seconds: number;
  // Only present when unlocked
  message?: string;
  attachment_name?: string | null;
  attachment_mime?: string | null;
  attachment_size?: number | null;
}

export interface DashboardStats {
  stats: {
    total: number;
    locked: number;
    unlocked: number;
  };
  upcoming_unlock: Capsule | null;
  recent_capsules: Capsule[];
  server_time: string;
}

export interface SystemInfo {
  app_name: string;
  version: string;
  environment: string;
  storage_provider: 'local' | 's3' | 'supabase';
  storage_label: string;
  database_engine: string;
  max_upload_size_mb: number;
  aws_configured: boolean;
  supabase_configured: boolean;
  server_time: string;
}
