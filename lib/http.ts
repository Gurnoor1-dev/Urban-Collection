import { NextRequest, NextResponse } from 'next/server';import { isSameOrigin } from './security';
export function sameOrigin(request:NextRequest){const origin=request.headers.get('origin');const host=request.headers.get('x-forwarded-host')||request.headers.get('host');return isSameOrigin(origin,host);}
export function apiError(error:unknown){const code=error instanceof Error?error.message:'';if(code==='UNAUTHORIZED')return NextResponse.json({error:'Sign in to continue.'},{status:401});if(code==='FORBIDDEN')return NextResponse.json({error:'You do not have permission to do that.'},{status:403});return NextResponse.json({error:'Something went wrong. Please try again.'},{status:500});}
export function money(value:number){return Math.round(value);}
