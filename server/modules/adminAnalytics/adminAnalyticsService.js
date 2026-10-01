import prisma from "../../config/prismaClient.js";

/**
 * Analytics & Reports — every number is computed from live data (enquiries,
 * their items, status history and retailers). There is no pricing in the
 * pipeline yet (quotations aren't in use), so volume is reported in pieces
 * and enquiries rather than rupees.
 *
 * Periods are calendar days in IST: "7D" = today and the 6 days before it.
 * Each period is compared with the equally long window right before it
 * (YTD compares with the same stretch of last year).
 */

const DAY = 86_400_000;
const IST = 330 * 60_000; // +05:30, no DST
const WON = ["CONFIRMED", "CLOSED"];
const LOST = ["CANCELLED", "REJECTED"];
const PIPELINE = ["PENDING", "IN_REVIEW", "CONTACTED", "QUOTED", "NEGOTIATING", "CONFIRMED", "CLOSED", "CANCELLED", "REJECTED"];

// Enquiry.createdAt is a UTC timestamp without zone → shift to an IST date.
const istDay = (col) => `((${col} AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata')::date`;

const istMidnight = (t) => Math.floor((t + IST) / DAY) * DAY - IST;
const istYmd = (t) => new Date(t + IST).toISOString().slice(0, 10);

export function periodBounds(period, now = Date.now()) {
  const to = now;
  let from;
  let prevFrom;
  let prevTo;
  if (period === "YTD") {
    const y = new Date(now + IST).getUTCFullYear();
    from = Date.UTC(y, 0, 1) - IST;
    prevFrom = Date.UTC(y - 1, 0, 1) - IST;
    prevTo = prevFrom + (to - from);
  } else {
    const days = { "7D": 7, "30D": 30, "90D": 90 }[period];
    from = istMidnight(now) - (days - 1) * DAY;
    prevTo = from;
    prevFrom = from - (to - from);
  }
  return {
    from: new Date(from),
    to: new Date(to),
    prevFrom: new Date(prevFrom),
    prevTo: new Date(prevTo),
  };
}

// Day → bucket plan for the trend chart: daily up to 31 days, weekly up to
// ~4 months, monthly beyond that.
function buildBuckets(from, to) {
  const start = istMidnight(from.getTime());
  const end = istMidnight(to.getTime());
  const days = Math.round((end - start) / DAY) + 1;
  const buckets = [];
  if (days <= 31) {
    for (let t = start; t <= end; t += DAY) buckets.push({ start: istYmd(t), end: istYmd(t), unit: "day" });
  } else if (days <= 120) {
    for (let t = start; t <= end; t += 7 * DAY) {
      buckets.push({ start: istYmd(t), end: istYmd(Math.min(t + 6 * DAY, end)), unit: "week" });
    }
  } else {
    let d = new Date(start + IST);
    while (d.getTime() - IST <= end) {
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth();
      const monthEnd = Date.UTC(y, m + 1, 0) - IST;
      buckets.push({ start: istYmd(d.getTime() - IST), end: istYmd(Math.min(monthEnd, end)), unit: "month" });
      d = new Date(Date.UTC(y, m + 1, 1));
    }
  }
  return buckets;
}

const n = (v) => (v == null ? 0 : Number(v));
const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

export async function getAnalytics({ period }) {
  const { from, to, prevFrom, prevTo } = periodBounds(period);

  const [kpiRows, pieceRows, signupRows, openRows, responseRows, dailyRows, funnelRows, productRows, categoryRows, teamRows, regionRows, retailerRows] =
    await Promise.all([
      // Headline counts for this period and the previous one.
      prisma.$queryRaw`
        SELECT
          COUNT(*) FILTER (WHERE e."createdAt" >= ${from}) AS "enquiries",
          COUNT(*) FILTER (WHERE e."createdAt" >= ${from} AND e."status"::text = ANY(${WON})) AS "won",
          COUNT(*) FILTER (WHERE e."createdAt" >= ${from} AND e."status"::text = ANY(${LOST})) AS "lost",
          COUNT(DISTINCT e."retailerId") FILTER (WHERE e."createdAt" >= ${from}) AS "retailers",
          COUNT(*) FILTER (WHERE e."createdAt" < ${prevTo}) AS "prevEnquiries",
          COUNT(*) FILTER (WHERE e."createdAt" < ${prevTo} AND e."status"::text = ANY(${WON})) AS "prevWon",
          COUNT(DISTINCT e."retailerId") FILTER (WHERE e."createdAt" < ${prevTo}) AS "prevRetailers"
        FROM "Enquiry" e
        WHERE (e."createdAt" >= ${from} AND e."createdAt" <= ${to})
           OR (e."createdAt" >= ${prevFrom} AND e."createdAt" < ${prevTo})`,

      prisma.$queryRaw`
        SELECT
          COALESCE(SUM(i."quantity") FILTER (WHERE e."createdAt" >= ${from}), 0) AS "pieces",
          COALESCE(SUM(i."quantity") FILTER (WHERE e."createdAt" < ${prevTo}), 0) AS "prevPieces",
          COUNT(DISTINCT i."productSku") FILTER (WHERE e."createdAt" >= ${from}) AS "designs"
        FROM "EnquiryItem" i
        JOIN "Enquiry" e ON e."id" = i."enquiryId"
        WHERE (e."createdAt" >= ${from} AND e."createdAt" <= ${to})
           OR (e."createdAt" >= ${prevFrom} AND e."createdAt" < ${prevTo})`,

      prisma.$queryRaw`
        SELECT
          COUNT(*) FILTER (WHERE r."createdAt" >= ${from}) AS "signups",
          COUNT(*) FILTER (WHERE r."createdAt" < ${prevTo}) AS "prevSignups"
        FROM "Retailer" r
        WHERE (r."createdAt" >= ${from} AND r."createdAt" <= ${to})
           OR (r."createdAt" >= ${prevFrom} AND r."createdAt" < ${prevTo})`,

      // Open pipeline right now (not period-bound).
      prisma.$queryRaw`
        SELECT COUNT(*) AS "open"
        FROM "Enquiry" e
        WHERE e."status"::text <> ALL(${[...WON, ...LOST]})`,

      // First staff response: first status change made by an admin.
      prisma.$queryRaw`
        SELECT
          AVG(EXTRACT(EPOCH FROM (f."firstAt" - e."createdAt")) / 3600) AS "avgHours",
          COUNT(*) AS "responded"
        FROM "Enquiry" e
        JOIN LATERAL (
          SELECT MIN(h."createdAt") AS "firstAt"
          FROM "EnquiryStatusHistory" h
          WHERE h."enquiryId" = e."id" AND h."changedById" IS NOT NULL
        ) f ON f."firstAt" IS NOT NULL
        WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to}`,

      prisma.$queryRawUnsafe(
        `SELECT ${istDay('e."createdAt"')}::text AS "day",
                COUNT(*) AS "enquiries",
                COUNT(*) FILTER (WHERE e."status"::text = ANY($3)) AS "won"
         FROM "Enquiry" e
         WHERE e."createdAt" >= $1 AND e."createdAt" <= $2
         GROUP BY 1`,
        from,
        to,
        WON,
      ),

      prisma.$queryRaw`
        SELECT e."status"::text AS "status", COUNT(*) AS "count"
        FROM "Enquiry" e
        WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to}
        GROUP BY 1`,

      // Most requested designs — grouped by the SKU snapshot so deleted
      // variants still count; current product details are joined when present.
      prisma.$queryRaw`
        WITH cur AS (
          SELECT i."productSku" AS "sku",
                 MAX(i."productName") AS "snapName",
                 MAX(i."imageUrl") AS "snapImage",
                 (ARRAY_AGG(v."productId") FILTER (WHERE v."productId" IS NOT NULL))[1] AS "productId",
                 COUNT(DISTINCT e."id") AS "enquiries",
                 SUM(i."quantity") AS "pieces",
                 COUNT(DISTINCT e."retailerId") AS "retailers",
                 COUNT(DISTINCT e."id") FILTER (WHERE e."status"::text = ANY(${WON})) AS "won"
          FROM "EnquiryItem" i
          JOIN "Enquiry" e ON e."id" = i."enquiryId"
          LEFT JOIN "ProductVariant" v ON v."id" = i."variantId"
          WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to}
          GROUP BY i."productSku"
        ),
        prev AS (
          SELECT i."productSku" AS "sku", COUNT(DISTINCT e."id") AS "enquiries"
          FROM "EnquiryItem" i
          JOIN "Enquiry" e ON e."id" = i."enquiryId"
          WHERE e."createdAt" >= ${prevFrom} AND e."createdAt" < ${prevTo}
          GROUP BY i."productSku"
        )
        SELECT cur.*, COALESCE(prev."enquiries", 0) AS "prevEnquiries",
               p."name", p."slug", c."name" AS "category",
               (SELECT pi."imageUrl" FROM "ProductImage" pi
                 WHERE pi."productId" = p."id"
                 ORDER BY pi."isPrimary" DESC, pi."displayOrder" ASC LIMIT 1) AS "image"
        FROM cur
        LEFT JOIN prev ON prev."sku" = cur."sku"
        LEFT JOIN "Product" p ON p."id" = COALESCE(cur."productId", (SELECT p2."id" FROM "Product" p2 WHERE p2."sku" = cur."sku"))
        LEFT JOIN "Category" c ON c."id" = p."categoryId"
        ORDER BY cur."enquiries" DESC, cur."pieces" DESC, cur."sku" ASC
        LIMIT 10`,

      prisma.$queryRaw`
        SELECT COALESCE(c."name", 'Uncategorised') AS "category",
               COUNT(DISTINCT e."id") AS "enquiries",
               SUM(i."quantity") AS "pieces"
        FROM "EnquiryItem" i
        JOIN "Enquiry" e ON e."id" = i."enquiryId"
        LEFT JOIN "ProductVariant" v ON v."id" = i."variantId"
        LEFT JOIN "Product" p ON p."id" = COALESCE(v."productId", (SELECT p2."id" FROM "Product" p2 WHERE p2."sku" = i."productSku"))
        LEFT JOIN "Category" c ON c."id" = p."categoryId"
        WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to}
        GROUP BY 1
        ORDER BY "pieces" DESC, "category" ASC`,

      // Team: who assigned / worked on this period's enquiries. "Handled" =
      // assigned to them or they moved its status at least once.
      prisma.$queryRaw`
        WITH touch AS (
          SELECT e."id" AS "enquiryId", e."status"::text AS "status", e."assignedToId" AS "adminId", TRUE AS "assigned"
          FROM "Enquiry" e
          WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to} AND e."assignedToId" IS NOT NULL
          UNION
          SELECT DISTINCT e."id", e."status"::text, h."changedById", FALSE
          FROM "EnquiryStatusHistory" h
          JOIN "Enquiry" e ON e."id" = h."enquiryId"
          WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to} AND h."changedById" IS NOT NULL
        ),
        updates AS (
          SELECT h."changedById" AS "adminId", COUNT(*) AS "updates"
          FROM "EnquiryStatusHistory" h
          WHERE h."createdAt" >= ${from} AND h."createdAt" <= ${to} AND h."changedById" IS NOT NULL
          GROUP BY 1
        )
        SELECT a."id", a."name", a."email",
               COUNT(DISTINCT t."enquiryId") AS "handled",
               COUNT(DISTINCT t."enquiryId") FILTER (WHERE t."assigned") AS "assigned",
               COUNT(DISTINCT t."enquiryId") FILTER (WHERE t."status" = ANY(${WON})) AS "won",
               COUNT(DISTINCT t."enquiryId") FILTER (WHERE t."status" = ANY(${LOST})) AS "lost",
               COALESCE(MAX(u."updates"), 0) AS "updates"
        FROM touch t
        JOIN "Admin" a ON a."id" = t."adminId"
        LEFT JOIN updates u ON u."adminId" = a."id"
        GROUP BY a."id", a."name", a."email"
        ORDER BY "handled" DESC, "won" DESC, a."name" ASC`,

      prisma.$queryRaw`
        WITH region AS (
          SELECT r."id", COALESCE(NULLIF(TRIM(r."state"), ''), 'Not specified') AS "state"
          FROM "Retailer" r
        )
        SELECT g."state",
               COUNT(DISTINCT g."id") AS "retailers",
               COUNT(DISTINCT e."retailerId") FILTER (WHERE e."createdAt" >= ${from}) AS "activeRetailers",
               COUNT(DISTINCT e."id") FILTER (WHERE e."createdAt" >= ${from}) AS "enquiries",
               COUNT(DISTINCT e."id") FILTER (WHERE e."createdAt" < ${prevTo}) AS "prevEnquiries",
               COUNT(DISTINCT e."id") FILTER (WHERE e."createdAt" >= ${from} AND e."status"::text = ANY(${WON})) AS "won",
               (SELECT COALESCE(SUM(i."quantity"), 0)
                  FROM "EnquiryItem" i JOIN "Enquiry" e2 ON e2."id" = i."enquiryId"
                  JOIN region g2 ON g2."id" = e2."retailerId"
                 WHERE g2."state" = g."state" AND e2."createdAt" >= ${from} AND e2."createdAt" <= ${to}) AS "pieces"
        FROM region g
        LEFT JOIN "Enquiry" e ON e."retailerId" = g."id"
          AND ((e."createdAt" >= ${from} AND e."createdAt" <= ${to})
            OR (e."createdAt" >= ${prevFrom} AND e."createdAt" < ${prevTo}))
        GROUP BY g."state"
        ORDER BY "enquiries" DESC, "retailers" DESC, g."state" ASC`,

      prisma.$queryRaw`
        SELECT r."id", r."businessName", r."name", r."city", r."state",
               COUNT(DISTINCT e."id") AS "enquiries",
               COUNT(DISTINCT e."id") FILTER (WHERE e."status"::text = ANY(${WON})) AS "won",
               COALESCE(SUM(i."quantity"), 0) AS "pieces",
               MAX(e."createdAt") AS "lastEnquiryAt"
        FROM "Enquiry" e
        JOIN "Retailer" r ON r."id" = e."retailerId"
        LEFT JOIN "EnquiryItem" i ON i."enquiryId" = e."id"
        WHERE e."createdAt" >= ${from} AND e."createdAt" <= ${to}
        GROUP BY r."id"
        ORDER BY "enquiries" DESC, "pieces" DESC, r."businessName" ASC
        LIMIT 8`,
    ]);

  const k = kpiRows[0] || {};
  const pc = pieceRows[0] || {};
  const su = signupRows[0] || {};
  const enquiries = n(k.enquiries);
  const won = n(k.won);
  const prevEnquiries = n(k.prevEnquiries);
  const prevWon = n(k.prevWon);

  // Trend: fold daily rows into the bucket plan (missing days = 0).
  const byDay = new Map(dailyRows.map((r) => [r.day, r]));
  const trend = buildBuckets(from, to).map((b) => {
    let e = 0;
    let w = 0;
    for (let t = Date.parse(b.start); t <= Date.parse(b.end); t += DAY) {
      const row = byDay.get(new Date(t).toISOString().slice(0, 10));
      if (row) {
        e += n(row.enquiries);
        w += n(row.won);
      }
    }
    return { ...b, enquiries: e, won: w };
  });

  const funnelMap = Object.fromEntries(funnelRows.map((r) => [r.status, n(r.count)]));

  return {
    period,
    range: { from, to, prevFrom, prevTo },
    kpis: {
      enquiries,
      prevEnquiries,
      won,
      lost: n(k.lost),
      conversion: pct(won, enquiries),
      prevConversion: pct(prevWon, prevEnquiries),
      activeRetailers: n(k.retailers),
      prevActiveRetailers: n(k.prevRetailers),
      pieces: n(pc.pieces),
      prevPieces: n(pc.prevPieces),
      designs: n(pc.designs),
      signups: n(su.signups),
      prevSignups: n(su.prevSignups),
      openPipeline: n(openRows[0]?.open),
      avgResponseHours: responseRows[0]?.avgHours == null ? null : Math.round(Number(responseRows[0].avgHours) * 10) / 10,
      responded: n(responseRows[0]?.responded),
    },
    trend,
    funnel: PIPELINE.map((status) => ({ status, count: funnelMap[status] || 0 })),
    topProducts: productRows.map((r, i) => ({
      rank: i + 1,
      sku: r.sku,
      name: r.name || r.snapName,
      slug: r.slug || null,
      category: r.category || null,
      image: r.image || r.snapImage || null,
      enquiries: n(r.enquiries),
      prevEnquiries: n(r.prevEnquiries),
      pieces: n(r.pieces),
      retailers: n(r.retailers),
      won: n(r.won),
      conversion: pct(n(r.won), n(r.enquiries)),
    })),
    categories: categoryRows.map((r) => ({
      category: r.category,
      enquiries: n(r.enquiries),
      pieces: n(r.pieces),
    })),
    team: teamRows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      handled: n(r.handled),
      assigned: n(r.assigned),
      won: n(r.won),
      lost: n(r.lost),
      updates: n(r.updates),
      conversion: pct(n(r.won), n(r.handled)),
    })),
    regions: regionRows.map((r) => ({
      state: r.state,
      retailers: n(r.retailers),
      activeRetailers: n(r.activeRetailers),
      enquiries: n(r.enquiries),
      prevEnquiries: n(r.prevEnquiries),
      won: n(r.won),
      pieces: n(r.pieces),
    })),
    topRetailers: retailerRows.map((r) => ({
      id: r.id,
      businessName: r.businessName,
      name: r.name,
      city: r.city,
      state: r.state,
      enquiries: n(r.enquiries),
      won: n(r.won),
      pieces: n(r.pieces),
      lastEnquiryAt: r.lastEnquiryAt,
    })),
  };
}
