"use client";

import React from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Legend
} from 'recharts';
import { cn } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight, Package, DollarSign, ShoppingCart, Activity } from 'lucide-react';

interface OverviewTabProps {
    data: any; // Type strictly later
}

export function OverviewTab({ data }: OverviewTabProps) {
    if (!data || !data.kpis) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400 bg-white rounded border border-dashed border-gray-200">
                <Activity className="h-8 w-8 mb-2 opacity-20" />
                <p className="text-sm">Connecting to Command Center...</p>
            </div>
        )
    }

    const { kpis, trends } = data;

    return (
        <div className="space-y-6">
            {/* ROW 1: KPI CARDS (High Density) */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <KpiCard
                    title="Gross Revenue"
                    value={`$${kpis.revenue?.toLocaleString()}`}
                    subtext="Last 30 Days"
                    icon={DollarSign}
                    trend="+12.5%"
                    trendUp={true}
                />
                <KpiCard
                    title="Total Orders"
                    value={kpis.orders?.toLocaleString()}
                    subtext="Last 30 Days"
                    icon={ShoppingCart}
                    trend="+5.2%"
                    trendUp={true}
                />
                <KpiCard
                    title="Items Sold"
                    value={kpis.items_sold?.toLocaleString()}
                    subtext="Volume"
                    icon={Package}
                    trend="+8.1%"
                    trendUp={true}
                />
                <KpiCard
                    title="Avg Order Value"
                    value={`$${kpis.aov?.toFixed(2)}`}
                    subtext="per order"
                    trend="-2.4%"
                    trendUp={false}
                />
                <KpiCard
                    title="Gross Profit"
                    value={`$${kpis.gross_profit?.toLocaleString()}`}
                    subtext="Est. Margin"
                    trend="+15.3%"
                    trendUp={true}
                />
                <KpiCard
                    title="Return Rate"
                    value={`${(kpis.return_rate * 100).toFixed(1)}%`}
                    subtext="of items"
                    trend="+0.4%"
                    trendUp={false} // Low return rate is good, high is bad. Here +0.4% is bad.
                    inverse // Red if up
                />
            </div>

            {/* ROW 2: VISUALIZATIONS */}
            <div className="grid grid-cols-12 gap-6 h-[320px]">
                {/* Main Trend Chart */}
                <div className="col-span-12 lg:col-span-8 bg-white border border-gray-200 rounded-sm shadow-sm p-4 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                            Revenue & Order Volume
                            <span className="text-[10px] font-normal text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">Last 12 Months</span>
                        </h3>
                    </div>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trends} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                    dy={10}
                                />
                                <YAxis
                                    yAxisId="left"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                    tickFormatter={(val) => `$${val / 1000}k`}
                                />
                                <YAxis
                                    yAxisId="right"
                                    orientation="right"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                />
                                <Tooltip
                                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '12px' }}
                                />
                                <Area
                                    yAxisId="left"
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#2563eb"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                    name="Revenue"
                                />
                                <Area
                                    yAxisId="right"
                                    type="monotone"
                                    dataKey="orders"
                                    stroke="#94a3b8"
                                    strokeWidth={2}
                                    strokeDasharray="4 4"
                                    fill="none"
                                    name="Orders"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Fulfillment Mix (Stacked Bar) */}
                <div className="col-span-12 lg:col-span-4 bg-white border border-gray-200 rounded-sm shadow-sm p-4 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-800">Fulfillment Status</h3>
                    </div>
                    <div className="flex-1 w-full min-h-0">
                        {/* Mock Data for visual since API doesn't return this mix yet */}
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'Processing', value: 450 },
                                { name: 'Shipped', value: 1200 },
                                { name: 'Delivered', value: 3800 },
                                { name: 'Returned', value: 240 },
                            ]} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ROW 3: DETAILED TABLES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[250px]">
                {/* Top Categories */}
                <div className="bg-white border rounded-sm shadow-sm p-0 flex flex-col overflow-hidden">
                    <div className="border-b px-4 py-3 bg-gray-50 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-gray-800">Top Categories</h3>
                        <span className="text-[10px] text-gray-500">By Revenue</span>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 text-gray-500 font-semibold sticky top-0">
                                <tr>
                                    <th className="px-4 py-2">Category</th>
                                    <th className="px-4 py-2 text-right">Units</th>
                                    <th className="px-4 py-2 text-right">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data.top_categories?.map((cat: any, i: number) => (
                                    <tr key={i} className="hover:bg-gray-50/50">
                                        <td className="px-4 py-2.5 font-medium text-gray-700">{cat.category}</td>
                                        <td className="px-4 py-2.5 text-right text-gray-500">{cat.units}</td>
                                        <td className="px-4 py-2.5 text-right font-semibold text-gray-900">${cat.revenue?.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Brands */}
                <div className="bg-white border rounded-sm shadow-sm p-0 flex flex-col overflow-hidden">
                    <div className="border-b px-4 py-3 bg-gray-50 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-gray-800">Top Brands</h3>
                        <span className="text-[10px] text-gray-500">By Profit</span>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50 text-gray-500 font-semibold sticky top-0">
                                <tr>
                                    <th className="px-4 py-2">Brand</th>
                                    <th className="px-4 py-2 text-right">Revenue</th>
                                    <th className="px-4 py-2 text-right">Profit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data.top_brands?.map((brand: any, i: number) => (
                                    <tr key={i} className="hover:bg-gray-50/50">
                                        <td className="px-4 py-2.5 font-medium text-gray-700">{brand.brand}</td>
                                        <td className="px-4 py-2.5 text-right text-gray-500">${brand.revenue?.toLocaleString()}</td>
                                        <td className="px-4 py-2.5 text-right font-semibold text-green-600">${brand.profit?.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Sub-component: KPI Card (Internal)
function KpiCard({ title, value, subtext, icon: Icon, trend, trendUp, inverse }: any) {
    const isPositive = inverse ? !trendUp : trendUp;
    const TrendIcon = trendUp ? ArrowUpRight : ArrowDownRight;
    const trendColor = isPositive ? "text-green-600" : "text-red-600";
    const bgTrend = isPositive ? "bg-green-50" : "bg-red-50";

    return (
        <div className="bg-white border rounded-sm p-3 shadow-sm flex flex-col justify-between h-[100px] hover:border-blue-200 transition-colors">
            <div className="flex items-start justify-between">
                <div>
                    <h4 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">{title}</h4>
                    <div className="mt-1 text-xl font-bold text-gray-900 tracking-tight">{value}</div>
                </div>
                {Icon && <Icon className="h-4 w-4 text-gray-400 opacity-50" />}
            </div>

            <div className="flex items-center justify-between mt-auto pt-2">
                <span className="text-[10px] text-gray-400">{subtext}</span>
                <div className={cn("flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium", bgTrend, trendColor)}>
                    <TrendIcon className="h-3 w-3" />
                    {trend}
                </div>
            </div>
        </div>
    )
}
