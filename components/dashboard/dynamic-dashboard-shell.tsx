"use client";

import dynamic from 'next/dynamic';
import { Activity } from 'lucide-react';

const DashboardShell = dynamic(
    () => import('@/components/layout/dashboard-shell').then((mod) => mod.DashboardShell),
    {
        ssr: false,
        loading: () => (
            <div className="flex flex-col items-center justify-center h-screen w-full bg-[#f8f9fa] text-gray-400">
                <Activity className="h-8 w-8 mb-2 opacity-20 animate-pulse" />
                <p className="text-sm font-medium">Loading Command Center...</p>
            </div>
        ),
    }
);

export function DynamicDashboardShell({ initialData }: { initialData: any }) {
    return <DashboardShell initialData={initialData} />;
}
