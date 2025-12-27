"use client";

import React, { useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectSeparator
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Filter, RefreshCcw } from "lucide-react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";

export function GlobalHeader({ latestDate }: { latestDate?: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Custom Date State
    const [date, setDate] = useState<DateRange | undefined>({
        from: undefined,
        to: undefined,
    });
    const [isCustomOpen, setIsCustomOpen] = useState(false);

    // Helper to update URL params
    const createQueryString = (params: Record<string, string | null>) => {
        const newParams = new URLSearchParams(searchParams.toString());
        Object.entries(params).forEach(([key, value]) => {
            if (value === null) newParams.delete(key);
            else newParams.set(key, value);
        });
        return newParams.toString();
    };

    const handleFilterChange = (key: string, value: string) => {
        if (value === "custom") {
            setIsCustomOpen(true);
            return;
        }
        router.push(pathname + '?' + createQueryString({ [key]: value, from: null, to: null }));
    };

    const applyCustomDate = () => {
        if (date?.from && date?.to) {
            router.push(pathname + '?' + createQueryString({
                range: 'custom',
                from: format(date.from, 'yyyy-MM-dd'),
                to: format(date.to, 'yyyy-MM-dd')
            }));
            setIsCustomOpen(false);
        }
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white px-4 shadow-sm">
            {/* LEFT: Branding */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-white font-bold">
                        DL
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-gray-900 leading-none">TheLook Commerce</h1>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Operational Command Center</p>
                    </div>
                </div>
                <Separator orientation="vertical" className="h-8" />
            </div>

            {/* CENTER: Global Filters */}
            <div className="flex flex-1 items-center gap-2 px-4">
                <Popover open={isCustomOpen} onOpenChange={setIsCustomOpen}>
                    <PopoverTrigger asChild>
                        <div className="relative"> {/* Wrapper for positioning */}
                            <Select
                                defaultValue={searchParams.get('range') || "this_year"}
                                onValueChange={(val) => handleFilterChange('range', val)}
                            >
                                <SelectTrigger className="w-[180px] h-8 text-xs bg-gray-50 border-gray-200">
                                    <CalendarIcon className="mr-2 h-3 w-3 text-gray-500" />
                                    <SelectValue placeholder="Date Range" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="today">Today</SelectItem>
                                    <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                                    <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                                    <SelectItem value="this_quarter">This Quarter</SelectItem>
                                    <SelectItem value="this_year">This Year (2025)</SelectItem>
                                    <SelectItem value="2024">2024</SelectItem>
                                    <SelectItem value="2023">2023</SelectItem>
                                    <SelectSeparator />
                                    <SelectItem value="custom">Custom Range...</SelectItem>
                                    <SelectItem value="all_time">All Time</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={date?.from}
                            selected={date}
                            onSelect={setDate}
                            numberOfMonths={2}
                        />
                        <div className="p-3 border-t flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => setIsCustomOpen(false)}>Cancel</Button>
                            <Button size="sm" onClick={applyCustomDate}>Apply Range</Button>
                        </div>
                    </PopoverContent>
                </Popover>

                {/* Check if custom range is active to show in UI */}
                {searchParams.get('range') === 'custom' && (
                    <Badge variant="secondary" className="text-[10px] font-normal h-8">
                        {searchParams.get('from')} - {searchParams.get('to')}
                    </Badge>
                )}

                <Select
                    defaultValue={searchParams.get('geo') || "all_geo"}
                    onValueChange={(val) => handleFilterChange('geo', val)}
                >
                    <SelectTrigger className="w-[140px] h-8 text-xs bg-gray-50 border-gray-200">
                        <span className="text-gray-500 mr-1">Geo:</span>
                        <SelectValue placeholder="All Regions" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all_geo">All Regions</SelectItem>
                        <SelectItem value="usa">United States</SelectItem>
                        <SelectItem value="china">China</SelectItem>
                        <SelectItem value="uk">United Kingdom</SelectItem>
                        <SelectItem value="germany">Germany</SelectItem>
                        <SelectItem value="japan">Japan</SelectItem>
                    </SelectContent>
                </Select>

                <Select
                    defaultValue={searchParams.get('channel') || "all_channels"}
                    onValueChange={(val) => handleFilterChange('channel', val)}
                >
                    <SelectTrigger className="w-[140px] h-8 text-xs bg-gray-50 border-gray-200">
                        <span className="text-gray-500 mr-1">Source:</span>
                        <SelectValue placeholder="All Traffic" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all_channels">All Traffic</SelectItem>
                        <SelectItem value="organic">Organic Search</SelectItem>
                        <SelectItem value="social">Social Media</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="display">Display Ads</SelectItem>
                    </SelectContent>
                </Select>

                <Button variant="ghost" size="sm" className="h-8 w-8 px-0 text-gray-400 hover:text-gray-600">
                    <Filter className="h-4 w-4" />
                </Button>
            </div>

            {/* RIGHT: Meta & Actions */}
            <div className="flex items-center gap-3">
                <Badge variant="outline" className="h-7 gap-1 border-green-200 bg-green-50 text-green-700 font-normal">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Live
                </Badge>

                <div className="text-right hidden xl:block">
                    <p className="text-[10px] text-gray-400">Dataset Latest Date</p>
                    <p className="text-xs font-medium text-gray-700">{latestDate || "Loading..."}</p>
                </div>

                <Button variant="outline" size="icon" className="h-8 w-8">
                    <RefreshCcw className="h-3.5 w-3.5 text-gray-500" />
                </Button>
            </div>
        </header>
    );
}
