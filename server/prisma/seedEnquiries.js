/**
 * Dev seed — sample enquiry history for retailers.
 *
 *   node prisma/seedEnquiries.js
 *
 * Idempotent: retailers that already have enquiries are skipped, so it is
 * safe to re-run. Creates a spread of statuses so the retailer portal
 * (dashboard + enquiry history) has realistic data to render.
 */
import "dotenv/config";
import prisma from "../config/prismaClient.js";

const IMG = "https://images.unsplash.com/";
const PRODUCTS = [
  {
    productName: "Antique Temple Necklace Set",
    productSku: "RPG-NCK-014",
    metalColorName: "Yellow Gold",
    purityName: "22K",
    stoneTypeName: "Uncut Polki",
    grossWeight: "48.500",
    netWeight: "44.200",
    imageUrl: `${IMG}photo-1611591437281-460bfbe1220a?w=200&q=70&auto=format&fit=crop`,
  },
  {
    productName: "Polki Bridal Choker",
    productSku: "RPG-NCK-022",
    metalColorName: "Yellow Gold",
    purityName: "22K",
    stoneTypeName: "Polki",
    grossWeight: "62.300",
    netWeight: "57.800",
    imageUrl: `${IMG}photo-1599643478518-a784e5dc4c8f?w=200&q=70&auto=format&fit=crop`,
  },
  {
    productName: "Diamond Halo Cocktail Ring",
    productSku: "RPG-RNG-009",
    metalColorName: "White Gold",
    purityName: "18K",
    stoneTypeName: "Brilliant Cut",
    size: "14",
    grossWeight: "6.200",
    netWeight: "5.400",
    diamondWeight: "0.850",
    imageUrl: `${IMG}photo-1515562141207-7a88fb7ce338?w=200&q=70&auto=format&fit=crop`,
  },
  {
    productName: "Hand-set Gold Kada Pair",
    productSku: "RPG-BNG-031",
    metalColorName: "Yellow Gold",
    purityName: "22K",
    grossWeight: "84.000",
    netWeight: "84.000",
    imageUrl: `${IMG}photo-1535632787350-4e68ef0ac584?w=200&q=70&auto=format&fit=crop`,
  },
  {
    productName: "Chand Bali Jhumka Earrings",
    productSku: "RPG-EAR-018",
    metalColorName: "Yellow Gold",
    purityName: "22K",
    stoneTypeName: "Kundan",
    grossWeight: "18.700",
    netWeight: "16.900",
    imageUrl: `${IMG}photo-1602173574767-37ac01994b2a?w=200&q=70&auto=format&fit=crop`,
  },
];

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);

// status → ordered history chain
const HISTORY = {
  PENDING: ["PENDING"],
  CONTACTED: ["PENDING", "IN_REVIEW", "CONTACTED"],
  QUOTED: ["PENDING", "IN_REVIEW", "CONTACTED", "QUOTED"],
  CONFIRMED: ["PENDING", "IN_REVIEW", "CONTACTED", "QUOTED", "CONFIRMED"],
};

const HISTORY_NOTE = {
  PENDING: "Enquiry received — awaiting review.",
  IN_REVIEW: "Our sourcing team is reviewing your enquiry.",
  CONTACTED: "Trade desk reached out to confirm requirements.",
  QUOTED: "Quotation prepared and shared.",
  CONFIRMED: "Order confirmed — moving to production.",
};

// Per-retailer enquiry templates: [status, daysAgo, productIndexes[], note]
const TEMPLATES = [
  ["PENDING", 2, [0], "Need this temple set for a wedding order — please share trade rate."],
  ["CONTACTED", 6, [2, 4], "Looking at the diamond ring and jhumkas for festive stock."],
  ["QUOTED", 13, [1, 3, 4], "Bridal counter restock — choker, kada pair and earrings."],
  ["CONFIRMED", 27, [3, 0], "Confirmed festive order, dispatch before month end."],
];

async function nextNumberSeq() {
  // Continue numbering from whatever already exists.
  const last = await prisma.enquiry.findFirst({
    orderBy: { createdAt: "desc" },
    select: { enquiryNumber: true },
  });
  const m = last?.enquiryNumber?.match(/(\d+)\s*$/);
  return m ? parseInt(m[1], 10) : 0;
}

async function main() {
  const retailers = await prisma.retailer.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      businessName: true,
    },
  });

  if (retailers.length === 0) {
    console.log("No retailers found — register a retailer first, then re-run.");
    return;
  }

  let seq = await nextNumberSeq();
  const year = new Date().getFullYear();
  let created = 0;

  for (const retailer of retailers) {
    const existing = await prisma.enquiry.count({
      where: { retailerId: retailer.id },
    });
    if (existing > 0) {
      console.log(`• ${retailer.businessName} — already has enquiries, skipped.`);
      continue;
    }

    for (const [status, ageDays, productIdx, note] of TEMPLATES) {
      seq += 1;
      const enquiryNumber = `ENQ-${year}-${String(seq).padStart(4, "0")}`;
      const createdAt = daysAgo(ageDays);

      const items = productIdx.map((i, n) => {
        const p = PRODUCTS[i];
        return {
          productName: p.productName,
          productSku: p.productSku,
          variantSku: `${p.productSku}-V${n + 1}`,
          metalColorName: p.metalColorName ?? null,
          purityName: p.purityName ?? null,
          stoneTypeName: p.stoneTypeName ?? null,
          size: p.size ?? null,
          grossWeight: p.grossWeight ?? null,
          netWeight: p.netWeight ?? null,
          diamondWeight: p.diamondWeight ?? null,
          imageUrl: p.imageUrl,
          quantity: 1 + (n % 3),
          remark: null,
          createdAt,
          updatedAt: createdAt,
        };
      });

      const history = HISTORY[status].map((s, idx) => ({
        status: s,
        note: HISTORY_NOTE[s],
        // each step a little after the previous one
        createdAt: new Date(createdAt.getTime() + idx * 12 * 60 * 60 * 1000),
      }));

      await prisma.enquiry.create({
        data: {
          enquiryNumber,
          retailerId: retailer.id,
          status,
          retailerNote: note,
          contactName: retailer.name,
          contactEmail: retailer.email,
          contactPhone: retailer.phone,
          businessName: retailer.businessName,
          createdAt,
          updatedAt: history[history.length - 1].createdAt,
          items: { create: items },
          statusHistory: { create: history },
        },
      });
      created += 1;
    }
    console.log(`✓ ${retailer.businessName} — ${TEMPLATES.length} enquiries seeded.`);
  }

  console.log(`\nDone. ${created} enquiries created across ${retailers.length} retailer(s).`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
