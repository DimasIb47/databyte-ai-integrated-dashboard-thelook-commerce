"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';

interface CustomersTabProps {
    data: any;
}

export function CustomersTab({ data }: CustomersTabProps) {
    if (!data || !data.customers_tab) return null;

    const { top_spenders, acquisition_trend } = data.customers_tab;

    // Quick LTV Calc (Average of top 10)
    const avgVipSpend = top_spenders.reduce((sum: number, u: any) => sum + u.total_spend, 0) / (top_spenders.length || 1);

    return (
        <div className="space-y-6 h-full">
            {/* ROW 1: Customer KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-none shadow-sm bg-white">
                    <CardHeader className="p-4 pb-1">
                        <CardTitle className="text-xs font-medium text-gray-500 uppercase">New Users (Trend)</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-1">
                        <div className="text-2xl font-bold text-gray-900">
                            {acquisition_trend[acquisition_trend.length - 1]?.new_users?.toLocaleString() || 0}
                        </div>
                        <p className="text-[10px] text-gray-400">Last recorded month</p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-white">
                    <CardHeader className="p-4 pb-1">
                        <CardTitle className="text-xs font-medium text-gray-500 uppercase">VIP Average LTV</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-1">
                        <div className="text-2xl font-bold text-gray-900">${avgVipSpend.toFixed(0)}</div>
                        <p className="text-[10px] text-gray-400">Average lifetime spend of Top 10</p>
                    </CardContent>
                </Card>
            </div>

            {/* ROW 2: Analysis */}
            <div className="grid grid-cols-12 gap-6 h-[400px]">
                {/* LEFT: Acquisition Trend (Area) */}
                <Card className="col-span-12 lg:col-span-6 border-none shadow-sm bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">User Acquisition</CardTitle>
                        <CardDescription className="text-[11px]">New user signups over last 12 months</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={acquisition_trend} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="month" fontSize={11} />
                                <YAxis fontSize={11} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Area type="monotone" dataKey="new_users" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUsers)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* RIGHT: Top Spenders Table */}
                <Card className="col-span-12 lg:col-span-6 border-none shadow-sm bg-white flex flex-col">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Top VIP Customers</CardTitle>
                        <CardDescription className="text-[11px]">Highest lifetime value customers</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto p-0">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/50 text-gray-500 font-medium sticky top-0">
                                <tr>
                                    <th className="p-3 pl-6 font-normal">Customer Name</th>
                                    <th className="p-3 font-normal">Country</th>
                                    <th className="p-3 text-right font-normal">Orders</th>
                                    <th className="p-3 text-right font-normal pr-6">Total Spend</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {top_spenders.map((u: any, i: number) => (
                                    <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="p-3 pl-6 font-medium text-gray-700">
                                            {u.first_name || "Guest"}
                                        </td>
                                        <td className="p-3 text-gray-500">{u.country}</td>
                                        <td className="p-3 text-right text-gray-600">{u.order_count}</td>
                                        <td className="p-3 text-right font-mono text-green-600 font-medium pr-6">
                                            ${u.total_spend.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
