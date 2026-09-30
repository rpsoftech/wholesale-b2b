import { Link } from "react-router-dom";

/** Link for CMS-entered URLs: in-app paths use the router, anything else a plain anchor. */
export default function CmsLink({ to, children, ...rest }) {
  const href = (to || "").trim() || "/";
  if (/^(https?:|mailto:|tel:|\/\/)/i.test(href)) {
    const external = /^(https?:|\/\/)/i.test(href);
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href.startsWith("/") ? href : `/${href}`} {...rest}>
      {children}
    </Link>
  );
}
