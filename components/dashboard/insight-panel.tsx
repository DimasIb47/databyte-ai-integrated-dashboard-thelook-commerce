"use client";

import React, { useState, useEffect } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, RefreshCw, AlertTriangle, CheckCircle2, Info, AlertOctagon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Insight {
    id: string;
    title: string;
    priority: "critical" | "warning" | "info" | "positive";
    summary: string;
    root_cause: string;
    action_item: string;
    confidence: number;
}

interface InsightPanelProps {
    contextData?: any;
}

export function InsightPanel({ contextData }: InsightPanelProps) {
    const [insights, setInsights] = useState<Insight[]>([]);
    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [mode, setMode] = useState<'heuristic' | 'ai'>('heuristic');

    // Simple Rule-Based Generation (Heuristics)
    const generateHeuristics = (data: any) => {
        if (!data) return [];
        const rules: Insight[] = [];
        const { kpis } = data;

        // Rule 1: Profit Check
        if (kpis?.gross_profit < 0) {
            rules.push({
                id: 'rule-1', title: 'Negative Profit Warning', priority: 'critical',
                summary: 'Gross profit is negative for the selected period.',
                root_cause: 'COGS exceeding Revenue.', action_item: 'Review pricing strategy immediately.', confidence: 100
            });
        } else if (kpis?.gross_profit > 0 && kpis?.revenue > 0) {
            const margin = (kpis.gross_profit / kpis.revenue) * 100;
            if (margin < 20) {
                rules.push({
                    id: 'rule-1', title: 'Low Margin Alert', priority: 'warning',
                    summary: `Gross Margin is tight at ${margin.toFixed(1)}%.`,
                    root_cause: 'High cost relative to sales price.', action_item: 'Audit COGS or reduce discounts.', confidence: 100
                });
            } else {
                rules.push({
                    id: 'rule-1', title: 'Healthy Margins', priority: 'positive',
                    summary: `Gross Margin is strong at ${margin.toFixed(1)}%.`,
                    root_cause: 'Effective pricing and cost control.', action_item: 'Maintain current strategy.', confidence: 100
                });
            }
        }

        // Rule 2: Returns (Simple Threshold)
        if (kpis?.return_rate > 0.15) {
            rules.push({
                id: 'rule-2', title: 'High Return Rate', priority: 'critical',
                summary: `Return rate is ${(kpis.return_rate * 100).toFixed(1)}%, exceeding 15% threshold.`,
                root_cause: 'Potential product quality or sizing issues.', action_item: 'Investigate top returned SKUs.', confidence: 100
            });
        }

        // Default Info
        if (rules.length === 0) {
            rules.push({
                id: 'rule-def', title: 'System Normal', priority: 'info',
                summary: 'Key metrics are within standard operational ranges.',
                root_cause: 'Stable operations.', action_item: 'Monitor for changes.', confidence: 100
            });
        }

        return rules;
    };

    // Initialize with Heuristics
    useEffect(() => {
        if (contextData && mode === 'heuristic') {
            setInsights(generateHeuristics(contextData));
            setLastUpdated(new Date());
        }
    }, [contextData, mode]);

    const fetchInsights = async () => {
        setLoading(true);
        setMode('ai'); // Switch mode to show we are trying AI
        try {
            const res = await fetch('/api/generate-insight', {
                method: 'POST',
                body: JSON.stringify({ context: contextData }) // Send actual data context
            });
            const json = await res.json();
            if (json.success && json.insights) {
                setInsights(json.insights);
                setLastUpdated(new Date());
            }
        } catch (e) {
            console.error("Failed to generate insights", e);
            // Revert or show error
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-full border-l bg-white flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] w-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-50/50 to-white shrink-0">
                <div className="flex items-center gap-2">
                    <div className={cn("p-1.5 rounded transition-colors", mode === 'ai' ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-600")}>
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-gray-900 leading-none">
                            {mode === 'ai' ? 'AI Operations Assistant' : 'Rule-Based Monitor'}
                        </h3>
                        <p className="text-[10px] text-gray-400 mt-0.5 font-mono">
                            {mode === 'ai' ? 'GEMINI-2.5-PRO' : 'STATIC HEURISTICS'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Content Area - Scrollable */}
            <div className="flex-1 overflow-y-auto bg-gray-50/30">
                <div className="p-4 space-y-3">
                    {loading ? (
                        <div className="text-center py-10 text-gray-400 text-xs">
                            <div className="relative mx-auto mb-2 w-4 h-4">
                                <RefreshCw className="h-4 w-4 animate-spin absolute" />
                            </div>
                            Analyzing Operational Data...
                        </div>
                    ) : (
                        insights.map((insight) => (
                            <InsightCard key={insight.id} insight={insight} />
                        ))
                    )}
                    {insights.length === 0 && !loading && (
                        <div className="text-center py-10 text-gray-400 text-xs">
                            No insights available.
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-3 border-t bg-white shrink-0">
                <button
                    onClick={fetchInsights}
                    disabled={loading}
                    className={cn(
                        "w-full inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors h-9 px-4 py-2",
                        loading ? "bg-gray-100 text-gray-400" : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90 shadow-sm"
                    )}
                >
                    {loading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                    {loading ? "Analyzing..." : "Generate Deep AI Analysis"}
                </button>
                {lastUpdated && (
                    <p className="text-[9px] text-center text-gray-400 mt-2">
                        Last Update: {lastUpdated.toLocaleTimeString()}
                    </p>
                )}
            </div>
        </div>
    )
}

function InsightCard({ insight }: { insight: Insight }) {
    const { priority } = insight;

    // Style Mapping
    const styles: Record<string, any> = {
        critical: { border: "border-l-red-500", bg: "bg-red-50/10", badge: "bg-red-100 text-red-700", icon: AlertOctagon },
        warning: { border: "border-l-amber-500", bg: "bg-amber-50/10", badge: "bg-amber-100 text-amber-700", icon: AlertTriangle },
        positive: { border: "border-l-green-500", bg: "bg-green-50/10", badge: "bg-green-100 text-green-700", icon: CheckCircle2 },
        info: { border: "border-l-blue-500", bg: "bg-blue-50/10", badge: "bg-blue-100 text-blue-700", icon: Info },
    };

    const style = styles[priority] || styles.info;
    const Icon = style.icon;

    return (
        <div className={cn("group relative rounded-lg border bg-white p-3 shadow-sm hover:shadow-md transition-all cursor-pointer border-l-4", style.border)}>
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
                <h4 className="text-xs font-bold text-gray-800 leading-tight pr-4">{insight.title}</h4>
                <span className={cn("inline-flex items-center rounded-sm px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider", style.badge)}>
                    {priority}
                </span>
            </div>

            {/* Summary */}
            <p className="text-[11px] text-gray-600 mb-2 leading-relaxed">
                {insight.summary}
            </p>

            {/* Detailed Section */}
            <div className="mt-2 pt-2 border-t border-dashed border-gray-100 space-y-1.5 hidden group-hover:block animate-in fade-in duration-200">
                <div className="flex items-start gap-1.5">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase w-12 shrink-0">Cause:</span>
                    <span className="text-[10px] text-gray-700">{insight.root_cause}</span>
                </div>
                <div className="flex items-start gap-1.5">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase w-12 shrink-0">Action:</span>
                    <span className="text-[10px] text-blue-700 font-medium">{insight.action_item}</span>
                </div>
            </div>

            <div className="flex items-center justify-end mt-2">
                <span className="text-[9px] text-gray-300 font-mono">CONFIDENCE: {insight.confidence}%</span>
            </div>
        </div>
    )
}
