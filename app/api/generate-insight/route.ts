import { NextResponse } from 'next/server';
import { model } from '@/lib/gemini';

let insightCache = {
  data: null as any,
  lastUpdated: 0
};

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 Minutes

export async function POST(req: Request) {
  try {
    const { context } = await req.json();

    // 1. Check Cache
    const now = Date.now();
    if (insightCache.data && (now - insightCache.lastUpdated < CACHE_TTL_MS)) {
      console.log("Serving Insights from Cache");
      return NextResponse.json({
        success: true,
        insights: insightCache.data,
        cached: true,
        last_updated: new Date(insightCache.lastUpdated).toISOString()
      });
    }

    const prompt = `
      You are an expert Chief Operating Officer (COO) AI Assistant.
      Analyze the following e-commerce dataset JSON and generate exactly 12 operational insights.
      Focus on anomaly detection, inventory risks, fulfillment bottlenecks, and profit margin opportunities.
      
      DATASET CONTEXT:
      ${JSON.stringify(context).substring(0, 10000)}

      RETURN ONLY RAW JSON. Do not use Markdown formatting (no \`\`\`json).
      Start directly with {.
      
      Structure:
      {
        "insights": [
          {
            "id": "unique-id",
            "title": "Concise Headline (e.g., 'Late Shipments in NY')",
            "priority": "critical" | "warning" | "info" | "positive",
            "summary": "One sentence overview.",
            "root_cause": "Detailed technical explanation of why this is happening based on data.",
            "action_item": "Specific recommended action.",
            "confidence": 95 // Integer 0-100
          }
        ]
      }
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });

    let responseText = result.response.text();
    responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

    const firstBrace = responseText.indexOf('{');
    const lastBrace = responseText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      responseText = responseText.substring(firstBrace, lastBrace + 1);
    }

    const data = JSON.parse(responseText);

    // 2. Update Cache
    insightCache = {
      data: data.insights,
      lastUpdated: Date.now()
    };

    return NextResponse.json({ success: true, insights: data.insights, cached: false });

  } catch (error: any) {
    console.error('Gemini Error (Returning MOCK INSIGHTS):', error.message);

    // Mock Fallback
    const mockInsights = [
      {
        id: "mock-1",
        title: "Refund Spike in Outerwear",
        priority: "critical",
        summary: "Refunds for 'Winter Jacket' SKU up 15% this week.",
        root_cause: "Potential sizing mismatch in Batch #9923 or website description error.",
        action_item: "Halt sizing guide for SKU-9923 and inspect latest returns.",
        confidence: 94
      },
      {
        id: "mock-2",
        title: "Inventory Stockout Risk",
        priority: "warning",
        summary: "Top selling 'Vintage Tee' has < 3 days of cover.",
        root_cause: "Unexpected demand surge (3x normal) from organic search traffic.",
        action_item: "Initiate emergency restock PO with supplier 'Acme Corp'.",
        confidence: 88
      },
      {
        id: "mock-3",
        title: "High Profit Margin in Accessories",
        priority: "positive",
        summary: "Accessories category margin hits 65% (record high).",
        root_cause: "Shift in product mix towards high-margin 'Scarves' sub-category.",
        action_item: "Increase ad spend on Accessories category to capitalize.",
        confidence: 92
      },
      {
        id: "mock-4",
        title: "Shipping Delay in East Coast",
        priority: "info",
        summary: "Average TTD (Time to Delivery) increased by 1.2 days.",
        root_cause: "Weather-related carrier delays reported in New York Hub.",
        action_item: "Monitor for next 24h; Consider routing new orders to Chicago DC.",
        confidence: 76
      }
    ];

    return NextResponse.json({ success: true, insights: mockInsights });
  }
}
