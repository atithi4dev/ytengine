import { Link } from "react-router-dom";
import { FiFilm, FiPlay } from "react-icons/fi";
import { formatDuration, formatViews } from "../utils/format";
import UserAvatar from "./UserAvatar";

export default function VideoCard({ video, compact = false }) {
  if (!video) return null;

  const ownerName = video.owner?.fullName || video.owner?.userName || "Creator";

  return (
    <Link to={`/watch/${video._id}`} className={`video-card${compact ? " video-card-compact" : ""}`}>
      <div className="video-thumbnail">
        <FiFilm className="thumbnail-placeholder" aria-hidden="true" />
        {video.thumbnail && (
          <img src={video.thumbnail} alt="" loading="lazy" decoding="async"
            onError={(event) => { event.currentTarget.hidden = true; }} />
        )}
        <span className="thumbnail-play" aria-hidden="true"><FiPlay /></span>
        {video.duration > 0 && <span className="video-duration">{formatDuration(video.duration)}</span>}
      </div>
      <div className="video-details">
        {!compact && <UserAvatar src={video.owner?.avatar} name={ownerName} size="sm" />}
        <div className="video-description">
          <h3 className="line-clamp-2">{video.title}</h3>
          <p>{ownerName}</p>
          <p>{formatViews(video.views || 0)} views</p>
        </div>
      </div>
    </Link>
  );
}
