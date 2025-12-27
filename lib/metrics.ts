import { bigquery } from '@/lib/bigquery';

export async function getDashboardMetrics(range: string, geo: string, channel: string) {
    // --- Date Filter Logic ---
    let dateInterval = '30 DAY';
    let trendInterval = '12 MONTH';

    if (range === 'last_7_days') { dateInterval = '7 DAY'; trendInterval = '30 DAY'; }
    if (range === 'today') { dateInterval = '1 DAY'; trendInterval = '7 DAY'; }
    if (range === 'last_30_days') { dateInterval = '30 DAY'; trendInterval = '12 MONTH'; }
    if (range === 'this_quarter') { dateInterval = '90 DAY'; trendInterval = '12 MONTH'; }
    if (range === 'ytd') { dateInterval = '365 DAY'; trendInterval = '12 MONTH'; }

    // --- WHERE Clause Construction ---
    let whereClause = `WHERE oi.created_at >= TIMESTAMP(DATE_SUB(CURRENT_DATE(), INTERVAL ${dateInterval}))`;

    // Geo Filter
    if (geo === 'usa') whereClause += ` AND u.country = 'United States'`;
    if (geo === 'china') whereClause += ` AND u.country = 'China'`;
    if (geo === 'uk') whereClause += ` AND u.country = 'United Kingdom'`;
    if (geo === 'germany') whereClause += ` AND u.country = 'Germany'`;
    if (geo === 'japan') whereClause += ` AND u.country = 'Japan'`;

    // Channel Filter
    if (channel !== 'all_channels') {
        const source = channel.replace('organic', 'Organic').replace('social', 'Search').replace('email', 'Email').replace('display', 'Display');
        whereClause += ` AND u.traffic_source = '${source}'`;
    }

    // Common Join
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

    // 2. Trend Query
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

    return {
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
    };
}
