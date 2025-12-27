"use client"

import { useState } from "react";
import { MainChart } from "@/components/dashboard/main-chart";
import { InsightCard, InsightData } from "@/components/dashboard/insight-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export function DashboardClient({ initialData }: { initialData: any[] }) {
    const [insight, setInsight] = useState<InsightData | null>(null);
    const [loading, setLoading] = useState(false);

    const generateInsight = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/generate-insight', {
                method: 'POST',
                body: JSON.stringify({ context: initialData }),
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            const json = await res.json();
            if (json.success) {
                setInsight(json.insight);
            }
        } catch (error) {
            console.error("Failed to generate insight", error);
        } finally {
            setLoading(false);
        }
    };

    const totalRevenue = initialData.reduce((acc, curr) => acc + (curr.total_revenue || 0), 0);
    const totalOrders = initialData.reduce((acc, curr) => acc + (curr.total_orders || 0), 0);

    return (
        <div className="space-y-4">
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue (L12M)</CardTitle>
                        <span className="text-xl font-bold">$</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Orders (L12M)</CardTitle>
                        <span className="text-xl font-bold">#</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalOrders.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">+180 since last hour</p>
                    </CardContent>
                </Card>

                {/* Insight Action Area */}
                <div className="col-span-2 flex items-center justify-end gap-4 p-4 bg-muted/20 rounded-xl border border-dashed">
                    <div className="text-right">
                        <h3 className="font-semibold">AI Analyst</h3>
                        <p className="text-xs text-muted-foreground">Ask Gemini to find hidden patterns</p>
                    </div>
                    <Button onClick={generateInsight} disabled={loading} className="gap-2 bg-purple-600 hover:bg-purple-700">
                        <Sparkles className="h-4 w-4" />
                        {loading ? 'Analyzing...' : 'Generate Insights'}
                    </Button>
                </div>
            </div>

            {/* AI Insight Section - conditionally rendered */}
            {(insight || loading) && (
                <div className="grid gap-4 md:grid-cols-1">
                    <InsightCard insight={insight} isLoading={loading} />
                </div>
            )}

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
                <div className="col-span-7">
                    <MainChart data={initialData} />
                </div>
            </div>
        </div>
    );
}
