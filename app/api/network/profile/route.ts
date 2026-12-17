import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { syncClerkNetworkUser } from '@/lib/network/users';

export const runtime = 'nodejs';

export async function GET() {
  const user = await currentUser();
  const profile = user ? await syncClerkNetworkUser(user) : null;

  if (!profile) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ profile });
}
