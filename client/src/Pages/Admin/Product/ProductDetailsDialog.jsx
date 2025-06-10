import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../../components/ui/dialog";
import { ScrollArea } from "../../../components/ui/scroll-area";

export default function ProductDetailsDialog({ product, open, onOpenChange }) {
  if (!product) return null;

  const extractTextFromHTML = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || doc.body.innerText || "";
  };
  const truncatedDescription = (html) => {
    const plainText = extractTextFromHTML(html);
    return plainText;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[1000px] max-h-[90vh] p-0">
        <DialogHeader className="border-b p-4">
          <DialogTitle className="text-base">Product Details</DialogTitle>
          <DialogDescription className="text-xs">
            {product.productVariantTitle}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[75vh] p-4">
          {/* Basic Information */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Variant Title</p>
                <p className="break-all">{product.productVariantTitle}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Slug</p>
                <p className="break-all">{product.productVariantSlug}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">SKU</p>
                <p>{product.sku || "Not Available"}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Return Policy</p>
                <p>{product.returnPolicyText}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Created</p>
                <p>{new Date(product.createdAt).toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Updated</p>
                <p>{new Date(product.updatedAt).toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Status</p>
                <Badge
                  variant={product.isActive ? "default" : "destructive"}
                  className="text-xs"
                >
                  {product.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Pricing
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Selling Price</p>
                <p>₹{product.sellingPrice.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Final Price</p>
                <p>₹{product.finalPrice.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">GST</p>
                <p>{product.gst}%</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Stock</p>
                <p>{product.stock}</p>
              </div>
            </div>
          </div>

          {/* Inventory Flags */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Inventory Flags
            </h3>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge
                variant={product.isFeatured ? "default" : "outline"}
                className="text-xs"
              >
                Featured: {product.isFeatured ? "Yes" : "No"}
              </Badge>
              <Badge
                variant={product.isNewArrival ? "default" : "outline"}
                className="text-xs"
              >
                New Arrival: {product.isNewArrival ? "Yes" : "No"}
              </Badge>
              {product.newArrivalUntil && (
                <Badge variant="outline" className="text-xs">
                  Until:{" "}
                  {new Date(product.newArrivalUntil).toLocaleDateString()}
                </Badge>
              )}
            </div>
          </div>

          {/* Product Information */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Product Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Name</p>
                <p>{product.products.name}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Description</p>

                <div
                  dangerouslySetInnerHTML={{
                    __html: truncatedDescription(product.products?.description),
                  }}
                />
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Collection</p>
                <p>
                  {product.products.collection?.name} (
                  {product.products.collection?.gender})
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">
                  Collection Description
                </p>
                <p>{product.products.collection?.description}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Jewelry Type</p>
                <p>{product.products.jewelryType?.name}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Style</p>
                <p>{product.products.productStyle?.name}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Style Description</p>
                <p>{product.products.productStyle?.description}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Occasion</p>
                <p>{product.products.occasion?.name}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Tags</p>
                <div className="flex flex-wrap gap-1">
                  {product.products.tags?.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Meta Title</p>
                <p>{product.products.metaTitle}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Meta Description</p>
                <p>{product.products.metaDescription}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Meta Keywords</p>
                <div className="flex flex-wrap gap-1">
                  {product.products.metaKeywords?.map((keyword, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Metal Details */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Metal Details
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Type</p>
                <p>{product.metalVariant?.metalType?.name}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Purity</p>
                <p>{product.metalVariant?.purityLabel}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Price/Gram</p>
                <p>
                  ₹{product.metalVariant?.metalPriceInGram?.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Weight</p>
                <p>{product.metalWeightInGram}g</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Total Value</p>
                <p>
                  ₹
                  {(
                    product.metalVariant?.metalPriceInGram *
                    product.metalWeightInGram
                  ).toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Buy Back Price</p>
                <p>₹{product.metalVariant?.byBackPrice?.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Created</p>
                <p>
                  {new Date(product.metalVariant?.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Updated</p>
                <p>
                  {new Date(product.metalVariant?.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Gemstone Details */}
          {product.gemstoneVariant && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
                Gemstone Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Type</p>
                  <p>{product.gemstoneVariant.gemstoneType?.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Clarity</p>
                  <p>{product.gemstoneVariant.clarity}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Cut</p>
                  <p>{product.gemstoneVariant.cut}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Price/Carat</p>
                  <p>
                    ₹{product.gemstoneVariant.gemstonePrice?.toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Weight</p>
                  <p>{product.gemstoneWeightInCarat}ct</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Total Value</p>
                  <p>
                    ₹
                    {(
                      product.gemstoneVariant.gemstonePrice *
                      product.gemstoneWeightInCarat
                    ).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Shape</p>
                  <p>{product.gemstoneVariant.shape}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Dimensions</p>
                  <p>
                    {product.gemstoneVariant.height}×
                    {product.gemstoneVariant.width}×
                    {product.gemstoneVariant.depth}mm
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Certification</p>
                  <p>
                    {product.gemstoneVariant.certification} (
                    {product.gemstoneVariant.certificateNumber})
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Origin</p>
                  <p>{product.gemstoneVariant.origin}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Created</p>
                  <p>
                    {new Date(
                      product.gemstoneVariant.createdAt
                    ).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Updated</p>
                  <p>
                    {new Date(
                      product.gemstoneVariant.updatedAt
                    ).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Size and Making Charges */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Size & Making Charges
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Size</p>
                  <p>
                    {product.productSize?.label} {product.productSize?.unit}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Diamonds</p>
                  <p>{product.numberOfDiamonds}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Gemstones</p>
                  <p>{product.numberOfgemStones}</p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Created</p>
                  <p>
                    {new Date(product.productSize?.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-gray-600">Updated</p>
                  <p>
                    {new Date(product.productSize?.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {product.MakingChargeWeightRange && (
                <div className="space-y-2">
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Charge Category</p>
                    <p>{product.MakingChargeWeightRange.chargeCategory}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Charge Type</p>
                    <p>{product.MakingChargeWeightRange.chargeType}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Charge Value</p>
                    <p>{product.MakingChargeWeightRange.chargeValue}%</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Discount Type</p>
                    <p>{product.MakingChargeWeightRange.discountType}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Discount Value</p>
                    <p>{product.MakingChargeWeightRange.discountValue}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Weight Range</p>
                    <p>
                      {product.MakingChargeWeightRange.minWeight}g -{" "}
                      {product.MakingChargeWeightRange.maxWeight}g
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Category Set</p>
                    <p>
                      {
                        product.MakingChargeWeightRange.MakingChargeCategorySet
                          ?.category
                      }
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">
                      Category Description
                    </p>
                    <p>
                      {
                        product.MakingChargeWeightRange.MakingChargeCategorySet
                          ?.description
                      }
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Created</p>
                    <p>
                      {new Date(
                        product.MakingChargeWeightRange.createdAt
                      ).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Updated</p>
                    <p>
                      {product.MakingChargeWeightRange.updatedAt
                        ? new Date(
                            product.MakingChargeWeightRange.updatedAt
                          ).toLocaleString()
                        : "Not Updated"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-gray-600">Status</p>
                    <Badge
                      variant={
                        product.MakingChargeWeightRange.isActive
                          ? "default"
                          : "destructive"
                      }
                      className="text-xs"
                    >
                      {product.MakingChargeWeightRange.isActive
                        ? "Active"
                        : "Inactive"}
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
              Additional Information
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Karigar</p>
                <p>{product.Karigar?.name || "Not Assigned"}</p>
                {product.Karigar && (
                  <>
                    <p className="text-muted-foreground">
                      Email: {product.Karigar.email}
                    </p>
                    <p className="text-muted-foreground">
                      Phone: {product.Karigar.phone}
                    </p>
                    <p className="text-muted-foreground">
                      Location: {product.Karigar.location}
                    </p>
                    <p className="text-muted-foreground">
                      Expertise: {product.Karigar.expertise}
                    </p>
                    <p className="text-muted-foreground">
                      Created:{" "}
                      {new Date(product.Karigar.createdAt).toLocaleString()}
                    </p>
                    <p className="text-muted-foreground">
                      Updated:{" "}
                      {new Date(product.Karigar.updatedAt).toLocaleString()}
                    </p>
                    <p className="text-muted-foreground">
                      Status: {product.Karigar.isActive ? "Active" : "Inactive"}
                    </p>
                  </>
                )}
              </div>
              <div className="space-y-1">
                <p className="font-medium text-gray-600">Global Discount</p>
                {product.GlobalDiscount ? (
                  <>
                    <p>{product.GlobalDiscount.title}</p>
                    <p className="text-muted-foreground">
                      {product.GlobalDiscount.discountValue}
                      {product.GlobalDiscount.discountType === "PERCENTAGE"
                        ? "%"
                        : ""}{" "}
                      ({product.GlobalDiscount.discountType})
                    </p>
                    <p className="text-muted-foreground">
                      Description: {product.GlobalDiscount.description}
                    </p>
                    <p className="text-muted-foreground">
                      Status:{" "}
                      {product.GlobalDiscount.isActive ? "Active" : "Inactive"}
                    </p>
                    <p className="text-muted-foreground">
                      Priority: {product.GlobalDiscount.priority}
                    </p>
                    <p className="text-muted-foreground">
                      Created:{" "}
                      {new Date(
                        product.GlobalDiscount.createdAt
                      ).toLocaleString()}
                    </p>
                    <p className="text-muted-foreground">
                      Updated:{" "}
                      {new Date(
                        product.GlobalDiscount.updatedAt
                      ).toLocaleString()}
                    </p>
                    {product.GlobalDiscount.validFrom && (
                      <p className="text-muted-foreground">
                        Valid From:{" "}
                        {new Date(
                          product.GlobalDiscount.validFrom
                        ).toLocaleDateString()}
                      </p>
                    )}
                    {product.GlobalDiscount.validTo && (
                      <p className="text-muted-foreground">
                        Valid To:{" "}
                        {new Date(
                          product.GlobalDiscount.validTo
                        ).toLocaleDateString()}
                      </p>
                    )}
                  </>
                ) : (
                  <p>Not Applied</p>
                )}
              </div>
            </div>
          </div>

          {/* Product Images */}
          {product.productVariantImage?.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold mb-2 uppercase tracking-wider text-gray-500">
                Product Images
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {product.productVariantImage.map((image, index) => (
                  <div
                    key={index}
                    className="border rounded overflow-hidden aspect-square"
                  >
                    <img
                      src={image.imageUrl}
                      alt={`Product variant ${index + 1}`}
                      loading="lazy"
                      className="w-full h-full object-fit bg-gray-50"
                    />
                    <div className="p-2 text-xs truncate text-center">
                      {image.imageUrl.split("/").pop()}
                    </div>
                    <div className="p-2 text-xs text-center">
                      Created: {new Date(image.createdAt).toLocaleString()}
                    </div>
                    <div className="p-2 text-xs text-center">
                      Updated: {new Date(image.updatedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="border-t p-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="text-xs h-8"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
