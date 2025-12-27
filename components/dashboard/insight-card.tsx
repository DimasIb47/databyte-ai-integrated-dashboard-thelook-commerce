import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, Info, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InsightData {
    summary: string;
    sentiment: 'positive' | 'warning' | 'critical';
    reasoning: string;
    evidence: { label: string; value: string | number }[];
    citations: { row_id: string; description: string }[];
}

export function InsightCard({ insight, isLoading }: { insight: InsightData | null, isLoading: boolean }) {
    if (isLoading) {
        return (
            <Card className="animate-pulse bg-muted/20 border-border/40">
                <CardHeader className="h-24" />
            </Card>
        );
    }

    if (!insight) return null;

    const getIcon = () => {
        switch (insight.sentiment) {
            case 'positive': return <TrendingUp className="h-5 w-5 text-green-500" />;
            case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
            case 'critical': return <TrendingDown className="h-5 w-5 text-red-500" />;
            default: return <Info className="h-5 w-5 text-blue-500" />;
        }
    };

    const getBgColor = () => {
        switch (insight.sentiment) {
            case 'positive': return 'bg-green-500/10 border-green-500/20';
            case 'warning': return 'bg-yellow-500/10 border-yellow-500/20';
            case 'critical': return 'bg-red-500/10 border-red-500/20';
            default: return 'bg-background';
        }
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Card className={cn(
                    "cursor-pointer transition-all hover:scale-[1.01] hover:shadow-lg border-2",
                    getBgColor()
                )}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            AI Business Insight
                        </CardTitle>
                        {getIcon()}
                    </CardHeader>
                    <CardContent>
                        <div className="text-lg font-bold leading-tight">
                            {insight.summary}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <Info className="h-3 w-3" /> Click to see reasoning
                        </p>
                    </CardContent>
                </Card>
            </PopoverTrigger>

            <PopoverContent className="w-80 md:w-96 p-0 overflow-hidden" align="start">
                <div className="bg-muted/30 p-4 border-b">
                    <h4 className="font-semibold flex items-center gap-2">
                        AI Reasoning
                    </h4>
                </div>
                <div className="p-4 space-y-4">
                    <div className="text-sm text-foreground/80 leading-relaxed">
                        {/* Simple markdown rendering or just text */}
                        {insight.reasoning}
                    </div>

                    {insight.evidence.length > 0 && (
                        <div className="bg-background rounded-md border p-3">
                            <span className="text-xs font-semibold text-muted-foreground mb-2 block">Evidence & Data</span>
                            <div className="grid grid-cols-2 gap-2">
                                {insight.evidence.map((item, i) => (
                                    <div key={i} className="flex flex-col">
                                        <span className="text-[10px] text-muted-foreground uppercase">{item.label}</span>
                                        <span className="text-sm font-mono font-medium">{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {insight.citations.length > 0 && (
                        <div className="pt-2 border-t">
                            <span className="text-[10px] font-semibold text-muted-foreground block mb-2">Sources (Click to Filter)</span>
                            <div className="flex flex-wrap gap-2">
                                {insight.citations.map((cite, i) => (
                                    <Button key={i} variant="outline" size="sm" className="h-6 text-[10px]">
                                        {cite.row_id}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
