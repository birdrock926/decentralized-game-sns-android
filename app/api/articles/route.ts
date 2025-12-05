import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const message = { error: 'Articles feature has been removed.' };

export async function GET() {
  return NextResponse.json(message, { status: 410 });
}

export async function POST() {
  return NextResponse.json(message, { status: 410 });
}
