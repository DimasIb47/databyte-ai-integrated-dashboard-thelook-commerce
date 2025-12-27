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
    Pie
} from 'recharts';

interface InventoryTabProps {
    data: any;
}

export function InventoryTab({ data }: InventoryTabProps) {
    if (!data || !data.inventory_tab) return null;

    const { stock_by_category, dead_stock } = data.inventory_tab;

    // KPIs
    const totalStockValue = stock_by_category.reduce((sum: number, item: any) => sum + item.stock_value, 0);
    const totalUnits = stock_by_category.reduce((sum: number, item: any) => sum + item.stock_count, 0);

    return (
        <div className="space-y-6 h-full">
            {/* ROW 1: Inventory KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-none shadow-sm bg-white">
                    <CardHeader className="p-4 pb-1">
                        <CardTitle className="text-xs font-medium text-gray-500 uppercase">Total Inventory Value</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-1">
                        <div className="text-2xl font-bold text-gray-900">${(totalStockValue / 1000000).toFixed(2)}M</div>
                        <p className="text-[10px] text-gray-400">Current cost of goods held</p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-white">
                    <CardHeader className="p-4 pb-1">
                        <CardTitle className="text-xs font-medium text-gray-500 uppercase">Total Units in Stock</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-1">
                        <div className="text-2xl font-bold text-gray-900">{totalUnits.toLocaleString()}</div>
                        <p className="text-[10px] text-gray-400">Individual items</p>
                    </CardContent>
                </Card>
            </div>

            {/* ROW 2: Analysis */}
            <div className="grid grid-cols-12 gap-6 h-[400px]">
                {/* LEFT: Stock Distribution */}
                <Card className="col-span-12 lg:col-span-5 border-none shadow-sm bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-gray-700">Stock Value by Category</CardTitle>
                        <CardDescription className="text-[11px]">Where capital is tied up</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stock_by_category} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                                <XAxis type="number" fontSize={11} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                                <YAxis type="category" dataKey="category" fontSize={11} width={80} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Value']}
                                />
                                <Bar dataKey="stock_value" radius={[0, 4, 4, 0]} barSize={30} fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* RIGHT: Dead Stock Risk */}
                <Card className="col-span-12 lg:col-span-7 border-none shadow-sm bg-white flex flex-col">
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-sm font-bold text-gray-700">Dead Stock Risk (90+ Days)</CardTitle>
                            <CardDescription className="text-[11px]">Oldest inventory with zero movement involved</CardDescription>
                        </div>
                        <Badge variant="destructive" className="bg-red-50 text-red-700 hover:bg-red-100 border-red-200">
                            Action Required
                        </Badge>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto p-0">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/50 text-gray-500 font-medium sticky top-0">
                                <tr>
                                    <th className="p-3 pl-6 font-normal">Product Name</th>
                                    <th className="p-3 font-normal">Category</th>
                                    <th className="p-3 text-right font-normal">Unsold Units</th>
                                    <th className="p-3 text-right font-normal pr-6">Tied Capital</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {dead_stock.map((item: any, i: number) => (
                                    <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="p-3 pl-6 font-medium text-gray-700 truncate max-w-[200px]" title={item.name}>
                                            {item.name}
                                        </td>
                                        <td className="p-3 text-gray-500">{item.category}</td>
                                        <td className="p-3 text-right text-gray-600">{item.unsold_units}</td>
                                        <td className="p-3 text-right font-mono text-red-600 font-medium pr-6">
                                            ${item.tied_capital.toLocaleString()}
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
