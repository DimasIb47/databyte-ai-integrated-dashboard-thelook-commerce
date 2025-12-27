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
    ReferenceLine
} from 'recharts';

interface SalesProfitTabProps {
    data: any;
}

export function SalesProfitTab({ data }: SalesProfitTabProps) {
    if (!data || !data.sales_tab) return null;

    const { waterfall, sku_profitability } = data.sales_tab;

    // Transform Waterfall Data for Chart
    // Goal: Show Revenue breakdown
    const waterfallData = [
        { name: 'Gross Revenue', value: waterfall.gross_revenue, fill: '#3b82f6' }, // Blue
        { name: 'COGS', value: waterfall.cogs, fill: '#f59e0b' }, // Amber
        { name: 'Gross Profit', value: waterfall.gross_profit, fill: '#10b981' }, // Emerald
    ];

    const marginPercent = ((waterfall.gross_profit / waterfall.gross_revenue) * 100).toFixed(1);

    return (
        <div className="space-y-6 h-full">
            {/* ROW 1: Profit Composition & Analysis */}
            <div className="grid grid-cols-12 gap-6 h-[400px]">
                {/* LEFT: Profit Composition Chart (Waterfall-ish) */}
                <Card className="col-span-12 lg:col-span-5 border-none shadow-sm bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Profit Composition</CardTitle>
                        <CardDescription className="text-[11px]">Revenue vs Cost Breakdown</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={waterfallData} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                                <XAxis type="number" fontSize={11} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                                <YAxis type="category" dataKey="name" fontSize={11} width={80} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Amount']}
                                />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                                    {waterfallData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* RIGHT: High-Margin SKU Table */}
                <Card className="col-span-12 lg:col-span-7 border-none shadow-sm bg-white flex flex-col">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-sm font-bold text-gray-700">Top Profitable SKUs</CardTitle>
                            <CardDescription className="text-[11px]">Highest margin contribution products</CardDescription>
                        </div>
                        <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
                            Avg Margin: {marginPercent}%
                        </Badge>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto p-0">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/50 text-gray-500 font-medium sticky top-0">
                                <tr>
                                    <th className="p-3 pl-6 font-normal">Product Name</th>
                                    <th className="p-3 font-normal">Category</th>
                                    <th className="p-3 text-right font-normal">Revenue</th>
                                    <th className="p-3 text-right font-normal">Profit</th>
                                    <th className="p-3 text-right font-normal pr-6">Margin %</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {sku_profitability.map((item: any, i: number) => (
                                    <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="p-3 pl-6 font-medium text-gray-700 truncate max-w-[200px]" title={item.name}>
                                            {item.name}
                                        </td>
                                        <td className="p-3 text-gray-500">{item.category}</td>
                                        <td className="p-3 text-right font-mono text-gray-600">${item.revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                                        <td className="p-3 text-right font-mono text-green-600 font-medium">${item.profit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                                        <td className="p-3 text-right pr-6">
                                            <Badge variant={item.margin_percent > 50 ? 'secondary' : 'outline'} className="h-5 text-[10px font-normal">
                                                {item.margin_percent.toFixed(1)}%
                                            </Badge>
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
