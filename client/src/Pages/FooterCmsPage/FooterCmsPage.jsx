import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { fetchFooterCmsPage } from "../../api/Public/publicApi";

const FooterCmsPage = () => {
  const { slug } = useParams();
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPageData = async () => {
    try {
      setLoading(true);
      const response = await fetchFooterCmsPage(slug);
      console.log("Response from server:", response.data.data);

      if (response.status === 200) {
        setPageData(response.data.data);
      } else {
        console.log("Page not found");
      }
    } catch (err) {
      console.log(err.response?.data?.message || "Failed to fetch page");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchPageData();
  }, [slug]);

  if (loading) {
    return <div className="container mx-auto py-8 text-center">Loading...</div>;
  }

  if (!pageData) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url(/images/not-found-bg.jpg)" }}
      >
        <div className="bg-brown bg-opacity-50 p-12 rounded-lg backdrop-blur-sm">
          <h1 className="text-4xl font-bold text-white mb-4">
            404 - Page Not Found
          </h1>
          <p className="text-xl text-white mb-6">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <button
            className="px-6 py-3 bg-white  text-brown font-medium rounded-lg transition duration-300"
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-7xl mx-auto px-6 sm:px-4 py-6 sm:py-12 bg-white  text-[#27282C] tracking-wide leading-relaxed">
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: pageData.content }}
      />
    </div>
  );
};

export default FooterCmsPage;
