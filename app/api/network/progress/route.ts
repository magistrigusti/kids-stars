import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { corsPreflight, corsReply, rejectOtherOrigin } from '@/lib/network/staticFrontendCors';
import { syncClerkNetworkUser } from '@/lib/network/users';
import {
  getStoredTrainingProgress,
  saveStoredTrainingProgress,
} from '@/lib/network/trainingProgressStore';
import { sanitizeTrainingProgress } from '@/lib/network/trainingProgress';

export const runtime = 'nodejs';

export function OPTIONS(request: Request) { return corsPreflight(request, ['GET', 'PUT', 'POST']); }

export async function GET(request: Request) {
  const blocked = rejectOtherOrigin(request);
  if (blocked) return blocked;
  const user = await currentUser();
  const profile = user ? await syncClerkNetworkUser(user) : null;

  if (!profile) {
    return corsReply(request, NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
  }

  const progress = await getStoredTrainingProgress(
    profile.networkUserId,
    profile.legacyUserIds,
  );

  return corsReply(request, NextResponse.json({ progress }));
}

async function saveProgressRequest(request: Request) {
  const blocked = rejectOtherOrigin(request);
  if (blocked) return blocked;
  const user = await currentUser();
  const profile = user ? await syncClerkNetworkUser(user) : null;

  if (!profile) {
    return corsReply(request, NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
  }

  const body = await request.json().catch(() => null);
  if (!body?.progress || typeof body.progress !== 'object' || Array.isArray(body.progress)) {
    return corsReply(request, NextResponse.json({ error: 'Invalid progress' }, { status: 400 }));
  }
  const progress = sanitizeTrainingProgress(body.progress);
  const savedProgress = await saveStoredTrainingProgress(
    profile.networkUserId,
    progress,
    profile.legacyUserIds,
  );

  return corsReply(request, NextResponse.json({ progress: savedProgress }));
}

export async function PUT(request: Request) {
  return saveProgressRequest(request);
}

export async function POST(request: Request) {
  return saveProgressRequest(request);
}
