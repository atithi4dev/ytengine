import { FiFilm } from "react-icons/fi";

export default function EmptyState({ title, subtitle }) {
  return (
    <div className="empty-state panel">
      <FiFilm aria-hidden="true" />
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
