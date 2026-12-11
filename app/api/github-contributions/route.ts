import { NextRequest, NextResponse } from 'next/server';
import { fetchGitHubContributions } from '@/lib/github-card';

export const dynamic = 'force-dynamic';

// JSON twin of /api/github-graph so the About page can draw the calendar in the current theme.
export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get('username')?.trim() || 'JoshuaLozano04';

  try {
    const data = await fetchGitHubContributions(username);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load GitHub contributions.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
