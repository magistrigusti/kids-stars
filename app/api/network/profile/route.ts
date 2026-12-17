import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { corsPreflight, corsReply, rejectOtherOrigin } from '@/lib/network/staticFrontendCors';
import { syncClerkNetworkUser } from '@/lib/network/users';

export const runtime = 'nodejs';

export function OPTIONS(request: Request) { return corsPreflight(request, ['GET']); }

export async function GET(request: Request) {
  const blocked = rejectOtherOrigin(request);
  if (blocked) return blocked;
  const user = await currentUser();
  const profile = user ? await syncClerkNetworkUser(user) : null;

  if (!profile) {
    return corsReply(request, NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
  }

  return corsReply(request, NextResponse.json({ profile }));
}
