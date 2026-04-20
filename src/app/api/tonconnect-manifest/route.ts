import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  // Use the actual request host so it works on any port (3000, 3001, etc.)
  const host = req.headers.get('host') ?? 'localhost:3000';
  const protocol = host.startsWith('localhost') ? 'http' : 'https';
  const origin = `${protocol}://${host}`;

  return NextResponse.json(
    {
      url: origin,
      name: 'TonCoach',
      iconUrl: 'https://ton.org/download/ton_symbol.png',
    },
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json',
      },
    }
  );
}
