import { NextResponse } from 'next/server';
import { getDashboardMetrics } from '@/lib/metrics';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || 'last_30_days';
    const geo = searchParams.get('geo') || 'all_geo';
    const channel = searchParams.get('channel') || 'all_channels';

    const data = await getDashboardMetrics(range, geo, channel);

    return NextResponse.json({
      success: true,
      data
    });

  } catch (error: any) {
    console.error('BigQuery Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
