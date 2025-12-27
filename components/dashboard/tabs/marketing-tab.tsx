"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    PieChart,
    Pie,
    Legend
} from 'recharts';

interface MarketingTabProps {
    data: any;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export function MarketingTab({ data }: MarketingTabProps) {
    if (!data || !data.marketing_tab) return null;

    const { traffic_performance } = data.marketing_tab;

    // Process Data
    const totalRevenue = traffic_performance.reduce((sum: number, item: any) => sum + item.revenue, 0);
    const topRevenueSource = traffic_performance[0]; // Already sorted by revenue DESC
    const topAOVSource = [...traffic_performance].sort((a: any, b: any) => b.aov - a.aov)[0];

    return (
        <div className="space-y-6 h-full">
            {/* ROW 1: Marketing KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-none shadow-sm bg-white">
                    <CardHeader className="p-4 pb-1">
                        <CardTitle className="text-xs font-medium text-gray-500 uppercase">Top Revenue Source</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-1 flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-bold text-gray-900 capitalize">{topRevenueSource?.traffic_source || "N/A"}</div>
                            <p className="text-[10px] text-gray-400">
                                ${(topRevenueSource?.revenue || 0).toLocaleString()} ({(topRevenueSource?.revenue / totalRevenue * 100).toFixed(1)}%)
                            </p>
                        </div>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Volume Leader</Badge>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-white">
                    <CardHeader className="p-4 pb-1">
                        <CardTitle className="text-xs font-medium text-gray-500 uppercase">Highest Quality Traffic (AOV)</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-1 flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-bold text-gray-900 capitalize">{topAOVSource?.traffic_source || "N/A"}</div>
                            <p className="text-[10px] text-gray-400">
                                Avg Order: ${Math.round(topAOVSource?.aov || 0)}
                            </p>
                        </div>
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Value Leader</Badge>
                    </CardContent>
                </Card>
            </div>

            {/* ROW 2: Analysis */}
            <div className="grid grid-cols-12 gap-6 h-[400px]">
                {/* LEFT: Revenue Mix (Pie) */}
                <Card className="col-span-12 lg:col-span-6 border-none shadow-sm bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Revenue Share by Channel</CardTitle>
                        <CardDescription className="text-[11px]">Which sources drive the most sales?</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={traffic_performance}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="revenue"
                                    nameKey="traffic_source"
                                >
                                    {traffic_performance.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* RIGHT: AOV Comparison (Bar) */}
                <Card className="col-span-12 lg:col-span-6 border-none shadow-sm bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Customer Value by Channel</CardTitle>
                        <CardDescription className="text-[11px]">Average Order Value (AOV)</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={traffic_performance} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="traffic_source" fontSize={11} tickFormatter={(val) => val.charAt(0).toUpperCase() + val.slice(1)} />
                                <YAxis fontSize={11} tickFormatter={(val) => `$${val}`} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Avg Order Value']}
                                />
                                <Bar dataKey="aov" radius={[4, 4, 0, 0]} barSize={50} fill="#8884d8">
                                    {traffic_performance.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
