import { DynamicDashboardShell } from "@/components/dashboard/dynamic-dashboard-shell";

import { getDashboardMetrics } from "@/lib/metrics";

async function getData(searchParams: any) {
  try {
    const params = new URLSearchParams(searchParams);
    const range = params.get('range') || 'last_30_days';
    const geo = params.get('geo') || 'all_geo';
    const channel = params.get('channel') || 'all_channels';

    // Call BigQuery directly on the server (no fetch)
    const data = await getDashboardMetrics(range, geo, channel);
    return data;
  } catch (e) {
    console.error("Data Load Error:", e);
    return null;
  }
}

export default async function Home(props: { searchParams: Promise<any> }) {
  const searchParams = await props.searchParams;
  const data = await getData(searchParams);
  return <DynamicDashboardShell initialData={data} />;
}
