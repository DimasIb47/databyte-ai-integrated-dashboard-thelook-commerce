"use client";

import React, { useState } from 'react';
import { GlobalHeader } from './global-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from '@/lib/utils';
import { OverviewTab } from '@/components/dashboard/tabs/overview-tab';
import { SalesProfitTab } from '@/components/dashboard/tabs/sales-profit-tab';
import { FulfillmentTab } from '@/components/dashboard/tabs/fulfillment-tab';
import { InventoryTab } from '@/components/dashboard/tabs/inventory-tab';
import { MarketingTab } from '@/components/dashboard/tabs/marketing-tab';
import { CustomersTab } from '@/components/dashboard/tabs/customers-tab';
import { InsightPanel } from '@/components/dashboard/insight-panel';

// Local InsightPanel removed to use imported component

export function DashboardShell({ initialData }: { initialData?: any }) {
    const [activeTab, setActiveTab] = useState("overview");

    return (
        <div className="flex h-screen w-full flex-col bg-[#f8f9fa] overflow-hidden font-sans text-gray-900">
            <GlobalHeader latestDate={initialData?.meta?.latest_date} />

            <main className="flex-1 flex overflow-hidden">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                    {/* Top Navigation Bar */}
                    <div className="px-6 border-b bg-white">
                        <TabsList className="h-12 bg-transparent gap-6 p-0">
                            {["Overview", "Sales & Profit", "Fulfillment", "Inventory", "Marketing", "Customers"].map((tab) => {
                                const value = tab.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');
                                return (
                                    <TabsTrigger
                                        key={value}
                                        value={value}
                                        className="h-full rounded-none border-b-2 border-transparent px-2 pb-3 pt-3 text-sm font-medium text-gray-500 hover:text-gray-900 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=active]:shadow-none bg-transparent"
                                    >
                                        {tab}
                                    </TabsTrigger>
                                )
                            })}
                        </TabsList>
                    </div>

                    {/* Main Content Grid */}
                    <div className="flex-1 p-0 overflow-hidden relative">
                        {/* 
                           We use a grid here. 
                           For layout "Overview": 8 cols content, 4 cols insight panel.
                        */}
                        <TabsContent value="overview" className="h-full m-0 p-0 data-[state=active]:flex">
                            <div className="flex h-full w-full">
                                {/* CENTER: Main Dashboard Canvas (8/12 cols approx 70%) */}
                                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-6">
                                    <OverviewTab data={initialData} />
                                </div>

                                {/* RIGHT: Insight Panel (Fixed, 4/12 cols approx 30%, max 400px) */}
                                <div className="w-[380px] h-full hidden xl:block border-l bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 overflow-hidden">
                                    <InsightPanel contextData={initialData} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="sales-profit" className="h-full m-0 p-0 data-[state=active]:flex">
                            <div className="flex h-full w-full">
                                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-6">
                                    <SalesProfitTab data={initialData} />
                                </div>
                                <div className="w-[380px] h-full hidden xl:block border-l bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 overflow-hidden">
                                    <InsightPanel contextData={initialData} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="fulfillment" className="h-full m-0 p-0 data-[state=active]:flex">
                            <div className="flex h-full w-full">
                                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-6">
                                    <FulfillmentTab data={initialData} />
                                </div>
                                <div className="w-[380px] h-full hidden xl:block border-l bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 overflow-hidden">
                                    <InsightPanel contextData={initialData} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="inventory" className="h-full m-0 p-0 data-[state=active]:flex">
                            <div className="flex h-full w-full">
                                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-6">
                                    <InventoryTab data={initialData} />
                                </div>
                                <div className="w-[380px] h-full hidden xl:block border-l bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 overflow-hidden">
                                    <InsightPanel contextData={initialData} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="marketing" className="h-full m-0 p-0 data-[state=active]:flex">
                            <div className="flex h-full w-full">
                                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-6">
                                    <MarketingTab data={initialData} />
                                </div>
                                <div className="w-[380px] h-full hidden xl:block border-l bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 overflow-hidden">
                                    <InsightPanel contextData={initialData} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="customers" className="h-full m-0 p-0 data-[state=active]:flex">
                            <div className="flex h-full w-full">
                                <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-6">
                                    <CustomersTab data={initialData} />
                                </div>
                                <div className="w-[380px] h-full hidden xl:block border-l bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 overflow-hidden">
                                    <InsightPanel contextData={initialData} />
                                </div>
                            </div>
                        </TabsContent>
                    </div>
                </Tabs>
            </main>
        </div>
    );
}
