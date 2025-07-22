import React, { useEffect, useState } from "react";
import { useCompare } from "../../Context/CompareContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { getProductComparison } from "../../api/Public/publicApi";

const CompareProducts = () => {
  const { compareProducts, clearCompare } = useCompare();
  const [comparisonData, setComparisonData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchComparisonData = async () => {
      try {
        setLoading(true);

        // Get slugs from URL parameters if they exist
        const slugsFromParams = searchParams.get("compare")?.split(",") || [];

        // Use compareProducts if available, otherwise fall back to URL params
        const slugsToCompare =
          compareProducts.length > 0
            ? compareProducts.map((p) => p.productVariantSlug)
            : slugsFromParams;

        if (slugsToCompare.length > 1) {
          const response = await getProductComparison(slugsToCompare);
          setComparisonData(response.data.data);

          // Update URL with current comparison slugs
          navigate(
            {
              search: `?compare=${slugsToCompare.join(",")}`,
            },
            { replace: true }
          );
        } else {
          setComparisonData([]);
        }
      } catch (error) {
        console.error("Error fetching comparison data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchComparisonData();
  }, [compareProducts, searchParams, navigate]);

  if (compareProducts.length < 2  && !searchParams.get('compare')) {
    return (
      <div className="p-4 max-w-7xl mx-auto text-center">
        <h2 className="text-xl font-semibold mb-4">Compare Products</h2>
        <p className="mb-4">You need at least 2 products to compare</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-4 max-w-7xl mx-auto">
        <h2 className="text-xl font-semibold mb-4">Compare Products</h2>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-64 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Define the attributes to compare
  const attributes = [
    {
      key: "finalPrice",
      label: "Price",
      format: (value) => `₹${value?.toLocaleString("en-IN")}`,
      accessor: (product) => product.finalPrice,
    },
    {
      key: "metalWeightInGram",
      label: "Metal Weight",
      format: (value) => `${value} gm`,
      accessor: (product) => product.metalWeightInGram,
    },
    {
      key: "gemstoneWeightInCarat",
      label: "Gemstone Weight",
      format: (value) => `${value} ct`,
      accessor: (product) => product.gemstoneWeightInCarat,
    },
    {
      key: "grossWeight",
      label: "Gross Weight",
      format: (value) => `${value} gm`,
      accessor: (product) => product.grossWeight,
    },
    {
      key: "metalType",
      label: "Metal Type",
      accessor: (product) => product.metalVariant?.metalType?.name,
    },
    {
      key: "metalPurity",
      label: "Metal Purity",
      accessor: (product) => product.metalVariant?.purityLabel,
    },
    {
      key: "metalColor",
      label: "Metal Color",
      accessor: (product) => product.metalColor?.name,
    },
    {
      key: "gemstoneType",
      label: "Gemstone Type",
      accessor: (product) =>
        product.gemstoneVariant?.gemstoneTypeId ? "Diamond" : "-",
    },
    {
      key: "gemstoneClarity",
      label: "Gemstone Clarity",
      accessor: (product) => product.gemstoneVariant?.clarity || "-",
    },
    {
      key: "gemstoneCut",
      label: "Gemstone Cut",
      accessor: (product) => product.gemstoneVariant?.cut || "-",
    },
    {
      key: "numberOfDiamonds",
      label: "Number of Diamonds",
      accessor: (product) => product.numberOfDiamonds,
    },
    {
      key: "description",
      label: "Description",
      accessor: (product) => product.products?.description,
    },
    {
      key: "stock",
      label: "Stock",
      accessor: (product) => product.stock,
    },
  ];

  return (
    <div className="p-4 overflow-x-auto max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Compare Products</h2>
        <Button variant="outline" onClick={clearCompare}>
          Clear Comparison
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr>
              <th className="w-1/5"></th>
              {comparisonData.map((product) => (
                <th key={product.id} className="text-center px-4 py-2">
                  <div className="relative w-full flex justify-center">
                    <img
                      src={
                        product.productVariantImage[0]?.imageUrl ||
                        "/placeholder.jpg"
                      }
                      alt={product.productVariantTitle}
                      className="h-24 object-cover rounded-md"
                    />
                  </div>
                  <p className="mt-2 text-sm underline text-gray-800">
                    {product.productVariantTitle}
                  </p>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="text-sm">
            {attributes.map((attr) => (
              <tr key={attr.key} className="border-t">
                <td className="font-semibold p-2">{attr.label}</td>
                {comparisonData.map((product) => {
                  const value = attr.accessor
                    ? attr.accessor(product)
                    : product[attr.key];
                  return (
                    <td
                      key={`${product.id}-${attr.key}`}
                      className="text-center p-2"
                    >
                      {attr.format ? attr.format(value) : value || "-"}
                    </td>
                  );
                })}
              </tr>
            ))}

            <tr className="border-t">
              <td className="font-semibold p-2"></td>
              {comparisonData.map((product) => (
                <td key={`${product.id}-action`} className="text-center p-4">
                  <Button asChild>
                    <a href={`/shop-all/details/${product.productVariantSlug}`}>
                      Buy Now
                    </a>
                  </Button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompareProducts;
