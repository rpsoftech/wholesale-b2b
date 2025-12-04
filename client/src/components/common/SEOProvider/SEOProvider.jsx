import React from "react";
import { Helmet } from "react-helmet";

const SEOProvider = ({ title, description, keywords, image, url }) => {
  return (
    <Helmet>
      <title>{title}</title>
      <link rel="canonical" href="https://jupidiamonds.com/" />
      <meta name="description" content={description} />
      <meta
        name="keywords"
        content={Array.isArray(keywords) ? keywords.join(", ") : ""}
      />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:description" content={description} />
      <meta name="twitter:card" content="summary_large_image" />
    </Helmet>
  );
};

export default SEOProvider;
