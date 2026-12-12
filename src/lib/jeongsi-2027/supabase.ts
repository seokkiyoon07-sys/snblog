import 'server-only';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type CampusKey = 'gisuk' | 'daechi';

export type JeongsiStatus =
  | 'submitted'
  | 'verified'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface SubjectScore {
  subject: string;
  std: string;
  pct: string;
  grade: string;
}

export interface JeongsiScores {
  historyGrade: string;
  korean: SubjectScore;
  math: SubjectScore;
  englishGrade: string;
  tamgu1: SubjectScore;
  tamgu2: SubjectScore;
  secondLang: {
    subject: string;
    grade: string;
  };
}

export interface JeongsiSubmissionRow {
  id: string;
  created_at: string;
  updated_at: string;
  campus: CampusKey;
  status: JeongsiStatus;
  student_name: string;
  phone: string;
  phone_last4: string;
  scores: JeongsiScores;
  teacher: string;
  consult_date: string;
  consult_method: '대면' | '비대면';
  consult_time: string;
  ga_choices: string[];
  na_choices: string[];
  da_choices: string[];
  tendency1: string;
  tendency2: string;
  cross_apply: string;
  program_name: string;
  program_account: string | null;
  program_account_purged_at: string | null;
  memo: string | null;
  score_file_path: string;
  score_file_name: string;
  score_file_mime: string | null;
  privacy_agreed: boolean;
  privacy_agreed_at: string;
  admin_note: string | null;
}

export const JEONGSI_TABLE = 'jeongsi_2027_submissions';

export function getJeongsiBucket(): string {
  return process.env.SUPABASE_JEONGSI_BUCKET?.trim() || 'jeongsi-2027-scores';
}

export function getSupabaseUrl(): string {
  return (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    ''
  );
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdminClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.'
    );
  }
  if (!cachedClient) {
    cachedClient = createClient(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}
