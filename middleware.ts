import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { staticFrontendOrigin } from './lib/network/staticFrontendCors';

const staticOrigin = staticFrontendOrigin();
const authorizedParties = [staticOrigin, process.env.RENDER_EXTERNAL_URL].filter((v): v is string => !!v);
const verifySession = clerkMiddleware(authorizedParties.length ? { authorizedParties } : {});
export default function middleware(request: NextRequest, event: NextFetchEvent) {
  if (request.method === 'OPTIONS' && ['/api/network/profile', '/api/network/progress'].includes(request.nextUrl.pathname)) {
    return NextResponse.next();
  }
  return verifySession(request, event);
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
