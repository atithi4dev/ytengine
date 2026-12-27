import { Link, useLocation } from "react-router-dom";
import EmptyState from "../components/EmptyState";

export default function BiliPlaceholder() {
  const { pathname } = useLocation();
  const title = pathname === "/ranking" ? "Rankings" : "Activity";

  return (
    <div className="space-y-5">
      <header className="page-heading"><h1>{title}</h1></header>
      <EmptyState title={`${title} is coming soon`} />
      <Link to="/" className="secondary-button">Browse videos</Link>
    </div>
  );
}
