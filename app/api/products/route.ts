import { NextResponse } from 'next/server';import { getCatalog } from '@/lib/catalog';
export const dynamic='force-dynamic';
export async function GET(){try{return NextResponse.json({products:await getCatalog()},{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});}catch{return NextResponse.json({error:'Product catalogue unavailable.'},{status:503});}}
