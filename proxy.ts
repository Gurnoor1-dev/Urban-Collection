import { auth } from '@/lib/auth';
export default auth.middleware({ loginUrl: '/sign-in', publicRoutes: ['/', '/shop', '/lookbook', '/stores', '/product', '/sign-in', '/api/health', '/api/auth', '/api/products', '/api/checkout', '/api/payments', '/api/webhooks/razorpay', '/api/orders', '/api/admin', '/api/appointments'] });
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
