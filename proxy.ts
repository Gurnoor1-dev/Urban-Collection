import { NextRequest, NextFetchEvent } from 'next/server';
import { getAuth } from '@/lib/auth';

const authOptions = {
  loginUrl: '/sign-in',
  publicRoutes: [
    '/',
    '/shop',
    '/lookbook',
    '/stores',
    '/product',
    '/sign-in',
    '/api/health',
    '/api/auth',
    '/api/products',
    '/api/checkout',
    '/api/payments',
    '/api/webhooks/razorpay',
    '/api/orders',
    '/api/admin',
    '/api/appointments',
  ],
};

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  return getAuth().middleware(authOptions)(request, event);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
