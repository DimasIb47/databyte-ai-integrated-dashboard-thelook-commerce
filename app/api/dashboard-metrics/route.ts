import { NextResponse } from 'next/server';
import { bigquery } from '@/lib/bigquery';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || 'last_30_days';
    const geo = searchParams.get('geo') || 'all_geo';
    const channel = searchParams.get('channel') || 'all_channels';

    // --- Date Filter Logic ---
    let dateInterval = '30 DAY';
    let trendInterval = '12 MONTH';

    if (range === 'last_7_days') { dateInterval = '7 DAY'; trendInterval = '30 DAY'; }
    if (range === 'today') { dateInterval = '1 DAY'; trendInterval = '7 DAY'; }
    if (range === 'last_30_days') { dateInterval = '30 DAY'; trendInterval = '12 MONTH'; }
    if (range === 'this_quarter') { dateInterval = '90 DAY'; trendInterval = '12 MONTH'; }
    if (range === 'ytd') { dateInterval = '365 DAY'; trendInterval = '12 MONTH'; } // Simplified YTD

    // --- WHERE Clause Construction ---
    let whereClause = `WHERE oi.created_at >= TIMESTAMP(DATE_SUB(CURRENT_DATE(), INTERVAL ${dateInterval}))`;

    // Geo Filter
    if (geo === 'usa') whereClause += ` AND u.country = 'United States'`;
    if (geo === 'china') whereClause += ` AND u.country = 'China'`;
    if (geo === 'uk') whereClause += ` AND u.country = 'United Kingdom'`;
    if (geo === 'germany') whereClause += ` AND u.country = 'Germany'`;
    if (geo === 'japan') whereClause += ` AND u.country = 'Japan'`;

    // Channel Filter (Traffic Source)
    if (channel !== 'all_channels') {
      whereClause += ` AND u.traffic_source = '${channel.replace('organic', 'Organic').replace('social', 'Search').replace('email', 'Email').replace('display', 'Display')}'`;
      // Note: Mapping 'social' to 'Search' for demo as dataset might not have Social. 'Search' is common in thelook.
      // Actually, let's just use the value directly but capitalize first letter mostly.
      // TheLook dataset values: 'Search', 'Organic', 'Email', 'Display', 'Facebook'
    }

    // Common Join (Needed for Geo/Channel filtering which are on Users table)
    const userJoin = `JOIN \`bigquery-public-data.thelook_ecommerce.users\` u ON oi.user_id = u.id`;

    // --- QUERIES ---

    // 1. KPI Query
    const kpiQuery = `
            SELECT
                SUM(oi.sale_price) as revenue,
                COUNT(DISTINCT oi.order_id) as orders,
                COUNT(oi.id) as items_sold,
                SUM(oi.sale_price - p.cost) as gross_profit,
                COUNTIF(oi.status = 'Returned') / NULLIF(COUNT(oi.id), 0) as return_rate
            FROM \`bigquery-public-data.thelook_ecommerce.order_items\` oi
            JOIN \`bigquery-public-data.thelook_ecommerce.products\` p ON oi.product_id = p.id
            ${userJoin}
            ${whereClause}
        `;

    // 2. Trend Query (Requires different date logic usually, but we'll apply filters too)
    // For trends, we usually want the *context* (last 12 months), but if Geo is selected, we filter by Geo.
    const trendWhere = `WHERE oi.status = 'Complete' AND oi.created_at >= TIMESTAMP(DATE_SUB(CURRENT_DATE(), INTERVAL ${trendInterval}))` +
      (geo !== 'all_geo' ? whereClause.replace(new RegExp(`WHERE.*?TIMESTAMP.*?INTERVAL.*?\\d+ DAY\\)\\)`), "") : "") + // Hacky regex to reuse geo clause
      (channel !== 'all_channels' ? whereClause.replace(new RegExp(`WHERE.*?TIMESTAMP.*?INTERVAL.*?\\d+ DAY\\)\\)`), "").replace((geo !== 'all_geo' ? /AND u.country = '.*'/ : ""), "") : "");

    // Cleaner Trend Where:
    let trendConditions = [`oi.status = 'Complete'`, `oi.created_at >= TIMESTAMP(DATE_SUB(CURRENT_DATE(), INTERVAL ${trendInterval}))`];
    if (geo === 'usa') trendConditions.push(`u.country = 'United States'`);
    if (geo === 'china') trendConditions.push(`u.country = 'China'`);
    if (geo === 'uk') trendConditions.push(`u.country = 'United Kingdom'`);
    if (geo === 'germany') trendConditions.push(`u.country = 'Germany'`);
    if (geo === 'japan') trendConditions.push(`u.country = 'Japan'`);

    const trendQuery = `
            SELECT
                FORMAT_DATE('%Y-%m', oi.created_at) as month,
                COUNT(DISTINCT oi.order_id) as orders,
                SUM(oi.sale_price) as revenue
            FROM \`bigquery-public-data.thelook_ecommerce.order_items\` oi
            ${userJoin}
            WHERE ${trendConditions.join(' AND ')}
            GROUP BY 1
            ORDER BY 1 ASC
        `;

    // 3. Top Categories
    const catQuery = `
            SELECT
                p.category,
                SUM(oi.sale_price) as revenue,
                COUNT(oi.id) as units
            FROM \`bigquery-public-data.thelook_ecommerce.order_items\` oi
            JOIN \`bigquery-public-data.thelook_ecommerce.products\` p ON oi.product_id = p.id
            ${userJoin}
            ${whereClause} AND oi.status = 'Complete'
            GROUP BY 1
            ORDER BY 2 DESC
            LIMIT 5
        `;

    // 4. Top Brands
    const brandQuery = `
            SELECT
                p.brand,
                SUM(oi.sale_price - p.cost) as profit,
                SUM(oi.sale_price) as revenue
            FROM \`bigquery-public-data.thelook_ecommerce.order_items\` oi
            JOIN \`bigquery-public-data.thelook_ecommerce.products\` p ON oi.product_id = p.id
            ${userJoin}
            ${whereClause} AND oi.status = 'Complete'
            GROUP BY 1
            ORDER BY 2 DESC
            LIMIT 5
        `;

    // Run in parallel
    const [kpiRows] = await bigquery.query({ query: kpiQuery });
    const [trendRows] = await bigquery.query({ query: trendQuery });
    const [catRows] = await bigquery.query({ query: catQuery });
    const [brandRows] = await bigquery.query({ query: brandQuery });

    const kpis = kpiRows[0] || {};

    return NextResponse.json({
      success: true,
      data: {
        kpis: {
          revenue: kpis.revenue || 0,
          orders: kpis.orders || 0,
          items_sold: kpis.items_sold || 0,
          gross_profit: kpis.gross_profit || 0,
          return_rate: kpis.return_rate || 0,
          aov: (kpis.revenue || 0) / (kpis.orders || 1)
        },
        trends: trendRows,
        top_categories: catRows,
        top_brands: brandRows,
        debug: { whereClause, range, geo }
      }
    });

  } catch (error: any) {
    console.error('BigQuery Error:', error);
    // Fallback for API errors
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
