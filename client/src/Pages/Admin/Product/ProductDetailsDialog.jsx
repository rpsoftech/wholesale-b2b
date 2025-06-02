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
          <DialogTitle className="text-2xl">Product Details</DialogTitle>
          <DialogDescription>
            Detailed information about {product.productVariantTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Image and Basic Info */}
          <div className="space-y-6">
            <div className="bg-gray-100 rounded-lg p-4 flex justify-center">
              <img
                src={product.products?.productImage}
                alt={product.productVariantTitle}
                className="h-64 w-auto object-contain rounded-lg"
              />
            </div>

            <div className="space-y-4 ">
              <h3 className="text-xl font-semibold">Basic Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between gap-4">
                  <span className="font-medium text-gray-600">SKU:</span>
                  <span className="text-right break-words">{product.sku}</span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="font-medium text-gray-600">
                    Variant Title:
                  </span>
                  <span className="text-right break-words">
                    {product.productVariantTitle}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="font-medium text-gray-600">Slug:</span>
                  <span className="text-sm text-gray-500 text-right break-words">
                    {product.productVariantSlug}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="font-medium text-gray-600">
                    Return Policy:
                  </span>
                  <span className="text-right break-words">
                    {product.returnPolicyText}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing and Inventory */}
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Pricing</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Selling Price:
                  </span>
                  <span>₹{product.sellingPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Final Price:
                  </span>
                  <span>₹{product.finalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">GST:</span>
                  <span>{product.gst}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Discount:</span>
                  <span>
                    {product.MakingChargeWeightRange?.discountValue || 0}
                    {product.MakingChargeWeightRange?.discountType ===
                    "PERCENTAGE"
                      ? "%"
                      : ""}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Inventory</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Stock:</span>
                  <span>{product.stock}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Status:</span>
                  <Badge variant={product.isActive ? "default" : "destructive"}>
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Featured:</span>
                  <Badge variant={product.isFeatured ? "default" : "outline"}>
                    {product.isFeatured ? "Yes" : "No"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    New Arrival:
                  </span>
                  <Badge variant={product.isNewArrival ? "default" : "outline"}>
                    {product.isNewArrival ? "Yes" : "No"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metal and Gemstone Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {/* Metal Variant */}
          <div className="border rounded-lg p-4">
            <h3 className="text-xl font-semibold mb-4">Metal Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Type:</span>
                <span>{product.metalVariant?.purityLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Price per gram:
                </span>
                <span>
                  ₹{product.metalVariant?.metalPriceInGram?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Weight:</span>
                <span>{product.metalWeightInGram}g</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Total Metal Value:
                </span>
                <span>
                  ₹
                  {(
                    product.metalVariant?.metalPriceInGram *
                    product.metalWeightInGram
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Gemstone Variant */}
          <div className="border rounded-lg p-4">
            <h3 className="text-xl font-semibold mb-4">Gemstone Details</h3>
            {product.gemstoneVariant ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Type:</span>
                  <span>Diamond</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Clarity:</span>
                  <span>{product.gemstoneVariant.clarity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Cut:</span>
                  <span>{product.gemstoneVariant.cut}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Price per carat:
                  </span>
                  <span>
                    ₹{product.gemstoneVariant.gemstonePrice?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">Weight:</span>
                  <span>{product.gemstoneWeightInCarat}ct</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Total Gemstone Value:
                  </span>
                  <span>
                    ₹
                    {(
                      product.gemstoneVariant.gemstonePrice *
                      product.gemstoneWeightInCarat
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Certification:
                  </span>
                  <span>
                    {product.gemstoneVariant.certification} (
                    {product.gemstoneVariant.certificateNumber})
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No gemstone details available</p>
            )}
          </div>
        </div>

        {/* Making Charges */}
        <div className="border rounded-lg p-4 mt-6">
          <h3 className="text-xl font-semibold mb-4">Making Charges</h3>
          {product.MakingChargeWeightRange ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Charge Category:
                  </span>
                  <span>{product.MakingChargeWeightRange.chargeCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Charge Type:
                  </span>
                  <span>{product.MakingChargeWeightRange.chargeType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Charge Value:
                  </span>
                  <span>{product.MakingChargeWeightRange.chargeValue}%</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Weight Range:
                  </span>
                  <span>
                    {product.MakingChargeWeightRange.minWeight}g -{" "}
                    {product.MakingChargeWeightRange.maxWeight}g
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Discount Type:
                  </span>
                  <span>{product.MakingChargeWeightRange.discountType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-600">
                    Discount Value:
                  </span>
                  <span>{product.MakingChargeWeightRange.discountValue}%</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No making charge details available</p>
          )}
        </div>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
