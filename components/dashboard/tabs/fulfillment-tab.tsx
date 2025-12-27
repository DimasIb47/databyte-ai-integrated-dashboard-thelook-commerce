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
    LineChart,
    Line
} from 'recharts';

interface FulfillmentTabProps {
    data: any;
}

export function FulfillmentTab({ data }: FulfillmentTabProps) {
    if (!data || !data.fulfillment_tab) return null;

    const { status_breakdown, shipping_by_state } = data.fulfillment_tab;

    // Helper to get color by status
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Complete': return 'bg-green-100 text-green-700 border-green-200';
            case 'Processing': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Shipped': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Returned': return 'bg-red-100 text-red-700 border-red-200';
            case 'Cancelled': return 'bg-gray-100 text-gray-700 border-gray-200';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    // Calculate Averages for Summary
    const avgShipHours = status_breakdown.find((s: any) => s.status === 'Complete')?.avg_hours_to_ship || 0;
    const avgTransitHours = status_breakdown.find((s: any) => s.status === 'Complete')?.avg_hours_transit || 0;

    const processData = [
        { name: 'Processing (To Ship)', hours: avgShipHours, fill: '#3b82f6' },
        { name: 'In Transit (To Deliver)', hours: avgTransitHours, fill: '#8b5cf6' },
    ];

    return (
        <div className="space-y-6 h-full">
            {/* ROW 1: Status KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {status_breakdown.map((item: any) => (
                    <Card key={item.status} className="border-none shadow-sm bg-white">
                        <CardContent className="p-4 flex flex-col justify-between h-[80px]">
                            <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                                {item.status}
                            </div>
                            <div className="flex items-end justify-between">
                                <span className="text-xl font-bold text-gray-900">{item.count.toLocaleString()}</span>
                                <Badge variant="outline" className={`text-[9px] h-4 px-1 ${getStatusColor(item.status)}`}>
                                    Orders
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ROW 2: Performance Analysis */}
            <div className="grid grid-cols-12 gap-6 h-[400px]">
                {/* LEFT: Shipping Process Speed */}
                <Card className="col-span-12 lg:col-span-5 border-none shadow-sm bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Order Fulfillment Speed</CardTitle>
                        <CardDescription className="text-[11px]">Average hours spent in each stage (Completed Orders)</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={processData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="name" fontSize={11} interval={0} />
                                <YAxis fontSize={11} label={{ value: 'Hours', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#9ca3af' } }} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    formatter={(value: any) => [`${Number(value).toFixed(1)} hrs`, 'Duration']}
                                />
                                <Bar dataKey="hours" radius={[4, 4, 0, 0]} barSize={60}>
                                    {processData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* RIGHT: Regional Bottlenecks */}
                <Card className="col-span-12 lg:col-span-7 border-none shadow-sm bg-white flex flex-col">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Regional Delivery Bottlenecks</CardTitle>
                        <CardDescription className="text-[11px]">Slowest average delivery times by state</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto p-0">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/50 text-gray-500 font-medium sticky top-0">
                                <tr>
                                    <th className="p-3 pl-6 font-normal">State/Region</th>
                                    <th className="p-3 text-right font-normal">Total Orders</th>
                                    <th className="p-3 text-right font-normal pr-6">Avg Delivery Days</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {shipping_by_state.map((item: any, i: number) => (
                                    <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="p-3 pl-6 font-medium text-gray-700">
                                            {item.state}
                                        </td>
                                        <td className="p-3 text-right text-gray-600">{item.orders.toLocaleString()}</td>
                                        <td className="p-3 text-right pr-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <span className={`font-mono font-medium ${item.avg_days_to_deliver > 4 ? 'text-red-500' : 'text-gray-700'}`}>
                                                    {item.avg_days_to_deliver ? item.avg_days_to_deliver.toFixed(1) : '—'} d
                                                </span>
                                                {/* Visual Bar */}
                                                <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${item.avg_days_to_deliver > 4 ? 'bg-red-400' : 'bg-blue-400'}`}
                                                        style={{ width: `${Math.min((item.avg_days_to_deliver || 0) * 15, 100)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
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
