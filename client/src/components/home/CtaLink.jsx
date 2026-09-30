import { Link } from "react-router-dom";

/**
 * CMS button link: internal paths use the router, "#anchors" and external
 * URLs a plain <a> (external ones open in a new tab). Renders nothing when the
 * CMS left the label empty.
 */
export default function CtaLink({ cta, className, children }) {
  if (!cta?.label) return null;
  const to = cta.link || "#";
  if (to.startsWith("/")) {
    return (
      <Link to={to} className={className}>
        {children ?? cta.label}
      </Link>
    );
  }
  const external = /^https?:/i.test(to);
  return (
    <a href={to} className={className} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children ?? cta.label}
    </a>
  );
}
