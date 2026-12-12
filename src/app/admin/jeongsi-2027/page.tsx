import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/admin-auth';
import { isSupabaseConfigured } from '@/lib/jeongsi-2027/supabase';
import JeongsiAdminClient from './JeongsiAdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminJeongsi2027Page() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login?callbackUrl=/admin/jeongsi-2027');
  }

  return (
    <JeongsiAdminClient
      adminEmail={session.user?.email ?? ''}
      supabaseConfigured={isSupabaseConfigured()}
    />
  );
}
