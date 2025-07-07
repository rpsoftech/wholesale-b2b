import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { fetchReviewsByVariant } from "../../api/Public/publicApi";

const ReviewCard = ({ variantId }) => {
  const [product, setProduct] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchReviewsByVariant(variantId);
      setProduct(response.data.data.reviews);

      console.log("response", response.data.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className=" mx-auto sm:p-4 border-b border-orange-100">
      <h2 className="text-lg font-semibold mb-4">Ratings & Reviews</h2>

      <div className="bg-white  rounded border-b border-brown">
        {/* User Info & Date */}
        <div className="flex justify-between p-4 bg-[#F1EEEE] items-center mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-300" />
            <span className="font-medium">Anshul Singh</span>
          </div>
          <div className="text-sm  text-right">
            <p className="text-[11px] text-[#716E6E]">Review uploaded</p>
            <p className="text-sm font-medium text-black">25 June, 2025</p>
          </div>
        </div>

        <div className="p-4 flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="max-w-4xl">
            {/* Star Rating and Title */}
            <div className="flex items-center gap-2 mb-2">
              <div className="flex text-brown">
                {[...Array(4)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill="currentColor"
                    stroke="currentColor"
                  />
                ))}
                <Star
                  size={16}
                  className="text-gray-300"
                  fill="currentColor"
                  stroke="currentColor"
                />
              </div>
              <span className="text-sm font-semibold">
                Absolutely Stunning!
              </span>
            </div>

            {/* Description */}
            <p className="text-gray-700 text-xs sm:text-sm mb-4">
              I recently purchased a necklace from, and I couldn’t be happier.
              The craftsmanship is exceptional, and it looks even more beautiful
              in person than in the pictures. It arrived in elegant packaging,
              perfect for gifting. I’ve received so many compliments
              already—definitely a timeless piece I’ll treasure for years!
            </p>
          </div>

          <div>
            <p className="text-sm  font-semibold mb-2">Image Uploaded</p>
            <div className="flex flex-wrap md:flex-row  gap-2">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="w-20 h-20 bg-gray-300 rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
