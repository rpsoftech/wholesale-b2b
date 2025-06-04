import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";

export default function ProductDetailsDialog({ product, open, onOpenChange }) {
  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-y-auto text-sm">
        <DialogHeader>
          <DialogTitle className="text-lg">Product Details</DialogTitle>
          <DialogDescription className="text-xs">
            Detailed information about {product.productVariantTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Basic Information */}
          <div className="space-y-2 border rounded p-3">
            <h3 className="text-sm font-semibold">Basic Information</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="font-medium text-gray-600">ID:</p>
                <p className="break-all">{product.id}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Product ID:</p>
                <p className="break-all">{product.productId}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Variant Title:</p>
                <p className="break-all">{product.productVariantTitle}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Slug:</p>
                <p className="break-all">{product.productVariantSlug}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Return Policy:</p>
                <p>{product.returnPolicyText}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Created At:</p>
                <p>{new Date(product.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Updated At:</p>
                <p>{new Date(product.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Pricing and Inventory */}
          <div className="space-y-2">
            <div className="border rounded p-3 mb-2">
              <h3 className="text-sm font-semibold">Pricing</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="font-medium text-gray-600">Selling Price:</p>
                  <p>₹{product.sellingPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Final Price:</p>
                  <p>₹{product.finalPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">GST:</p>
                  <p>{product.gst}%</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Discount:</p>
                  <p>
                    {product.MakingChargeWeightRange?.discountValue || 0}
                    {product.MakingChargeWeightRange?.discountType === "PERCENTAGE" ? "%" : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="border rounded p-3">
              <h3 className="text-sm font-semibold">Inventory</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="font-medium text-gray-600">Stock:</p>
                  <p>{product.stock}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Status:</p>
                  <Badge variant={product.isActive ? "default" : "destructive"} className="text-xs">
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Featured:</p>
                  <Badge variant={product.isFeatured ? "default" : "outline"} className="text-xs">
                    {product.isFeatured ? "Yes" : "No"}
                  </Badge>
                </div>
                <div>
                  <p className="font-medium text-gray-600">New Arrival:</p>
                  <Badge variant={product.isNewArrival ? "default" : "outline"} className="text-xs">
                    {product.isNewArrival ? "Yes" : "No"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="border rounded p-3 mt-2">
          <h3 className="text-sm font-semibold">Product Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <p className="font-medium text-gray-600">Name:</p>
              <p>{product.products.name}</p>
            </div>
            <div>
              <p className="font-medium text-gray-600">Description:</p>
              <p>{product.products.description}</p>
            </div>
            <div>
              <p className="font-medium text-gray-600">Meta Title:</p>
              <p>{product.products.metaTitle}</p>
            </div>
            <div>
              <p className="font-medium text-gray-600">Meta Description:</p>
              <p>{product.products.metaDescription}</p>
            </div>
            <div>
              <p className="font-medium text-gray-600">Tags:</p>
              <div className="flex flex-wrap gap-1">
                {product.products.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="font-medium text-gray-600">Meta Keywords:</p>
              <div className="flex flex-wrap gap-1">
                {product.products.metaKeywords.map((keyword, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Metal and Gemstone Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
          {/* Metal Variant */}
          <div className="border rounded p-3">
            <h3 className="text-sm font-semibold">Metal Details</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="font-medium text-gray-600">Metal Variant ID:</p>
                <p className="break-all">{product.metalVariantId}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Purity:</p>
                <p>{product.metalVariant?.purityLabel}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Price per gram:</p>
                <p>₹{product.metalVariant?.metalPriceInGram?.toLocaleString()}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Weight:</p>
                <p>{product.metalWeightInGram}g</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Total Value:</p>
                <p>
                  ₹
                  {(
                    product.metalVariant?.metalPriceInGram *
                    product.metalWeightInGram
                  ).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Buy Back Price:</p>
                <p>₹{product.metalVariant?.byBackPrice?.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Gemstone Variant */}
          <div className="border rounded p-3">
            <h3 className="text-sm font-semibold">Gemstone Details</h3>
            {product.gemstoneVariant ? (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="font-medium text-gray-600">Gemstone Variant ID:</p>
                  <p className="break-all">{product.gemstoneVariantId}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Type:</p>
                  <p>Diamond</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Clarity:</p>
                  <p>{product.gemstoneVariant.clarity}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Cut:</p>
                  <p>{product.gemstoneVariant.cut}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Price per carat:</p>
                  <p>₹{product.gemstoneVariant.gemstonePrice?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Weight:</p>
                  <p>{product.gemstoneWeightInCarat}ct</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Total Value:</p>
                  <p>
                    ₹
                    {(
                      product.gemstoneVariant.gemstonePrice *
                      product.gemstoneWeightInCarat
                    ).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Shape:</p>
                  <p>{product.gemstoneVariant.shape}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Dimensions:</p>
                  <p>
                    {product.gemstoneVariant.height}×{product.gemstoneVariant.width}×
                    {product.gemstoneVariant.depth}mm
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Certification:</p>
                  <p>
                    {product.gemstoneVariant.certification} ({product.gemstoneVariant.certificateNumber})
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Origin:</p>
                  <p>{product.gemstoneVariant.origin}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No gemstone details available</p>
            )}
          </div>
        </div>

        {/* Making Charges and Size */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
          {/* Making Charges */}
          <div className="border rounded p-3">
            <h3 className="text-sm font-semibold">Making Charges</h3>
            {product.MakingChargeWeightRange ? (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="font-medium text-gray-600">Range ID:</p>
                  <p className="break-all">{product.makingChargeWeightRangeId}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Category:</p>
                  <p>{product.MakingChargeWeightRange.chargeCategory}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Type:</p>
                  <p>{product.MakingChargeWeightRange.chargeType}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Value:</p>
                  <p>{product.MakingChargeWeightRange.chargeValue}%</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Weight Range:</p>
                  <p>
                    {product.MakingChargeWeightRange.minWeight}g -{" "}
                    {product.MakingChargeWeightRange.maxWeight}g
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Discount Type:</p>
                  <p>{product.MakingChargeWeightRange.discountType}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Discount Value:</p>
                  <p>{product.MakingChargeWeightRange.discountValue}%</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No making charge details available</p>
            )}
          </div>

          {/* Product Size */}
          <div className="border rounded p-3">
            <h3 className="text-sm font-semibold">Size Information</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="font-medium text-gray-600">Size ID:</p>
                <p className="break-all">{product.productSizeId}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Label:</p>
                <p>{product.productSize?.label}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Unit:</p>
                <p>{product.productSize?.unit}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Number of Diamonds:</p>
                <p>{product.numberOfDiamonds}</p>
              </div>
              <div>
                <p className="font-medium text-gray-600">Number of Gemstones:</p>
                <p>{product.numberOfgemStones}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="border rounded p-3 mt-2">
          <h3 className="text-sm font-semibold">Additional Information</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="font-medium text-gray-600">Karigar ID:</p>
              <p>{product.karigarId || "N/A"}</p>
            </div>
            <div>
              <p className="font-medium text-gray-600">Global Discount ID:</p>
              <p>{product.globalDiscountId || "N/A"}</p>
            </div>
            <div>
              <p className="font-medium text-gray-600">New Arrival Until:</p>
              <p>
                {product.newArrivalUntil
                  ? new Date(product.newArrivalUntil).toLocaleString()
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-xs">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}