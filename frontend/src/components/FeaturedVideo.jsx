import { useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiPlay } from "react-icons/fi";
import { formatDuration, formatViews } from "../utils/format";

export default function FeaturedVideo({ videos }) {
  const [index, setIndex] = useState(0);
  const count = Math.min(videos.length, 5);
  const current = index % count;
  const video = videos[current];

  return (
    <section className="featured-video" aria-label="Featured videos" aria-roledescription="carousel">
      {video.thumbnail && (
        <img key={video._id} className="featured-image" src={video.thumbnail} alt="" fetchPriority="high"
          onError={(event) => { event.currentTarget.hidden = true; }} />
      )}
      <div className="featured-copy" aria-live="polite">
        <p className="featured-label">Featured video</p>
        <h2 className="line-clamp-3">{video.title}</h2>
        <div className="featured-meta">
          <span>{video.owner?.fullName || video.owner?.userName || "Creator"}</span>
          <span>{formatViews(video.views)} views</span>
          {video.duration > 0 && <span>{formatDuration(video.duration)}</span>}
        </div>
        {video.description && <p className="featured-summary line-clamp-2">{video.description}</p>}
        <Link className="featured-play" to={`/watch/${video._id}`}><FiPlay fill="currentColor" /> Watch video</Link>
      </div>
      {count > 1 && (
        <div className="slide-controls">
          <button aria-label="Previous featured video" onClick={() => setIndex((current + count - 1) % count)}><FiChevronLeft /></button>
          <span>{current + 1} / {count}</span>
          <button aria-label="Next featured video" onClick={() => setIndex((current + 1) % count)}><FiChevronRight /></button>
        </div>
      )}
    </section>
  );
}
