import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

// Single source of truth for what an item row looks like to the UI.
// Snapshot fields come live from the variant — basket items are not yet
// frozen (that happens on enquiry submission via EnquiryItem snapshot).
const ITEM_INCLUDE = {
  variant: {
    select: {
      id: true,
      sku: true,
      size: true,
      grossWeight: true,
      netWeight: true,
      diamondWeight: true,
      isActive: true,
      metalColor: { select: { id: true, name: true } },
      purity: { select: { id: true, name: true } },
      stoneType: { select: { id: true, name: true } },
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          slug: true,
          isActive: true,
          erpActive: true,
          images: {
            where: { isPrimary: true },
            select: { imageUrl: true },
            take: 1,
          },
        },
      },
      images: {
        where: { isPrimary: true },
        select: { imageUrl: true },
        take: 1,
      },
    },
  },
};

function shapeItem(item) {
  const v = item.variant;
  // Prefer variant image, fall back to product primary image.
  const imageUrl =
    v?.images?.[0]?.imageUrl || v?.product?.images?.[0]?.imageUrl || null;
  return {
    id: item.id,
    variantId: item.variantId,
    quantity: item.quantity,
    remark: item.remark,
    productName: v?.product?.name || null,
    productSku: v?.product?.sku || null,
    productSlug: v?.product?.slug || null,
    variantSku: v?.sku || null,
    size: v?.size || null,
    grossWeight: v?.grossWeight ?? null,
    netWeight: v?.netWeight ?? null,
    diamondWeight: v?.diamondWeight ?? null,
    metalColorName: v?.metalColor?.name || null,
    purityName: v?.purity?.name || null,
    stoneTypeName: v?.stoneType?.name || null,
    imageUrl,
    // ERP pieces also need the ERP to still list them (erpActive null = manual).
    isAvailable: Boolean(v?.isActive && v?.product?.isActive && v?.product?.erpActive !== false),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function shapeBasket(basket) {
  return {
    id: basket.id,
    name: basket.name,
    status: basket.status,
    isDefault: basket.isDefault,
    submittedAt: basket.submittedAt,
    submittedEnquiryId: basket.submittedEnquiryId,
    items: basket.items.map(shapeItem),
    itemCount: basket.items.length,
    totalQuantity: basket.items.reduce((s, i) => s + i.quantity, 0),
    updatedAt: basket.updatedAt,
    createdAt: basket.createdAt,
  };
}

/**
 * Default basket per retailer = the ACTIVE basket flagged isDefault:true.
 * Created lazily on first use. We only ever expose one to the retailer.
 *
 * Uses upsert-by-find pattern (no compound unique on retailerId+isDefault+status
 * because basket can move ACTIVE→SUBMITTED but isDefault stays — we want the
 * SUBMITTED one to keep its flag for audit).
 */
export async function getOrCreateDefaultBasket(retailerId) {
  let basket = await prisma.enquiryBasket.findFirst({
    where: { retailerId, status: "ACTIVE", isDefault: true },
    select: { id: true },
  });
  if (basket) return basket.id;

  // No active basket — create one.
  const created = await prisma.enquiryBasket.create({
    data: {
      retailerId,
      name: "My Enquiry Basket",
      status: "ACTIVE",
      isDefault: true,
    },
    select: { id: true },
  });
  return created.id;
}

/* -------------------------------------------------------------------------- */
/*  Public API                                                                */
/* -------------------------------------------------------------------------- */

export async function getBasket(retailerId) {
  const id = await getOrCreateDefaultBasket(retailerId);
  const basket = await prisma.enquiryBasket.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: ITEM_INCLUDE,
      },
    },
  });
  return shapeBasket(basket);
}

export async function addItem(retailerId, { variantId, quantity, remark }) {
  // Verify variant exists + is active before mutating basket.
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: { id: true, isActive: true, product: { select: { isActive: true, erpActive: true } } },
  });
  if (!variant) throw new AppError("Product variant not found", 404);
  if (!variant.isActive || !variant.product?.isActive || variant.product?.erpActive === false) {
    throw new AppError("This product is not currently available", 400);
  }

  const basketId = await getOrCreateDefaultBasket(retailerId);

  // Upsert on (basketId, variantId) — increment qty if already in basket.
  const item = await prisma.enquiryBasketItem.upsert({
    where: { basketId_variantId: { basketId, variantId } },
    create: {
      basketId,
      variantId,
      quantity,
      remark: remark || null,
    },
    update: {
      quantity: { increment: quantity },
      // Keep latest remark if explicitly provided, else don't overwrite.
      ...(remark !== undefined ? { remark: remark || null } : {}),
    },
    include: ITEM_INCLUDE,
  });

  // Touch basket so updatedAt index stays meaningful.
  await prisma.enquiryBasket.update({
    where: { id: basketId },
    data: { updatedAt: new Date() },
  });

  return shapeItem(item);
}

export async function updateItem(retailerId, itemId, { quantity, remark }) {
  // Verify ownership through the basket join.
  const existing = await prisma.enquiryBasketItem.findUnique({
    where: { id: itemId },
    select: { id: true, basket: { select: { retailerId: true, status: true } } },
  });
  if (!existing || existing.basket.retailerId !== retailerId) {
    throw new AppError("Basket item not found", 404);
  }
  if (existing.basket.status !== "ACTIVE") {
    throw new AppError("Basket is not editable", 400);
  }

  const data = {};
  if (quantity !== undefined) data.quantity = quantity;
  if (remark !== undefined) data.remark = remark || null;

  const item = await prisma.enquiryBasketItem.update({
    where: { id: itemId },
    data,
    include: ITEM_INCLUDE,
  });
  return shapeItem(item);
}

export async function removeItem(retailerId, itemId) {
  const existing = await prisma.enquiryBasketItem.findUnique({
    where: { id: itemId },
    select: { id: true, basket: { select: { retailerId: true, status: true } } },
  });
  if (!existing || existing.basket.retailerId !== retailerId) {
    throw new AppError("Basket item not found", 404);
  }
  if (existing.basket.status !== "ACTIVE") {
    throw new AppError("Basket is not editable", 400);
  }
  await prisma.enquiryBasketItem.delete({ where: { id: itemId } });
  return { id: itemId, removed: true };
}

export async function clearBasket(retailerId) {
  const basketId = await getOrCreateDefaultBasket(retailerId);
  const { count } = await prisma.enquiryBasketItem.deleteMany({
    where: { basketId },
  });
  return { removed: count };
}
