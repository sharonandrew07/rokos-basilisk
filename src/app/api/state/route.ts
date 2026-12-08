import { NextRequest } from 'next/server';
import { codeOf, fail, json, snapshot } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) { try { return json(await snapshot(codeOf(req.nextUrl.searchParams.get('room')), req)); } catch (e) { return fail(e); } }
