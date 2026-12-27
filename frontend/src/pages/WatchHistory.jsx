import { useEffect, useState } from "react";
import { getWatchHistory } from "../api";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import VideoCard from "../components/VideoCard";

export default function WatchHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getWatchHistory();
        setHistory(res?.data?.data || []);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) return <LoadingState label="Loading watch history..." variant="grid" />;

  return (
    <div className="space-y-4">
      <header className="page-heading"><h1>Watch history</h1></header>
      {history.length === 0 ? (
        <EmptyState title="No watch history" subtitle="Start watching videos to build your history." />
      ) : (
        <div className="video-grid">
          {history.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
