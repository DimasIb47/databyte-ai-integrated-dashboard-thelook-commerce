import { DynamicDashboardShell } from "@/components/dashboard/dynamic-dashboard-shell";

async function getData(searchParams: any) {
  try {
    const query = new URLSearchParams(searchParams).toString();
    const res = await fetch(`http://localhost:3000/api/dashboard-metrics?${query}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch data');
    const json = await res.json();
    return json.data;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export default async function Home(props: { searchParams: Promise<any> }) {
  const searchParams = await props.searchParams;
  const data = await getData(searchParams);
  return <DynamicDashboardShell initialData={data} />;
}
