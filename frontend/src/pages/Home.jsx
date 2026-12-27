import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { getPublishedVideos } from "../api/video.api";
import FeaturedVideo from "../components/FeaturedVideo";
import VideoCard from "../components/VideoCard";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
// import ChatPanel from "../components/ChatPanel"; // Chat feature disabled
import { useUIStore } from "../stores/uiStore";

const tags = ["For You", "Animation", "Music", "Gaming", "Tech", "Lifestyle", "Live", "Bangumi", "Dance"];
export default function Home() {
  const location = useLocation();
  const [videos, setVideos] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 1, hasNextPage: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const setIsLoadingMore = useUIStore((state) => state.setIsLoadingMore);
  const requestId = useRef(0);
  const rail = useRef(null);
  const query = searchParams.get("q") || "";
  const activeTag = searchParams.get("tag") || "For You";

  const fetchVideos = useCallback(async ({ page = 1, append = false, silent = false } = {}) => {
    const currentRequest = ++requestId.current;
    try {
      if (append) {
        setLoadingMore(true);
        setIsLoadingMore(true);
      } else if (!silent) {
        setLoading(true);
      }

      setError("");
      const effectiveQuery = query || (activeTag !== "For You" ? activeTag : "");
      const params = {
        page,
        limit: 12,
      };
      if (effectiveQuery) {
        params.query = effectiveQuery;
      }
      const res = await getPublishedVideos(params);
      if (requestId.current !== currentRequest) return;

      const payload = res?.data?.data || {};
      
      // Handle both response structures: direct array or object with docs property
      const docs = Array.isArray(payload) ? payload : (payload.docs || []);
      
      // Determine if there are more pages
      let hasNextPage = false;
      if (Array.isArray(payload)) {
        hasNextPage = docs.length >= 12;
      } else {
        hasNextPage = payload.hasNextPage || false;
      }
      
      // If append request returns 0 results, definitely no more pages
      if (append && docs.length === 0) {
        hasNextPage = false;
      }
      
      const pageInfo = { page, hasNextPage };

      setVideos((prev) => (append ? [...prev, ...docs] : docs));
      setPageInfo(pageInfo);
      
      // Only show error message on initial load with no results
      if (!append && docs.length === 0) {
        setError(query ? `No result for "${query}". Try another search term.` : "No published videos available yet.");
      }
    } catch {
      if (requestId.current !== currentRequest) return;
      // Only show error on initial load, silently fail on pagination
      if (!append) {
        setError("Failed to load videos.");
      } else {
        // On pagination error, stop trying to load more pages
        setPageInfo((prev) => ({ ...prev, hasNextPage: false }));
      }
    } finally {
      if (requestId.current === currentRequest) {
        setLoadingMore(false);
        setIsLoadingMore(false);
        setLoading(false);
      }
    }
  }, [query, activeTag, setIsLoadingMore]);

  useEffect(() => {
    fetchVideos({ page: 1, append: false });
    return () => {
      requestId.current++;
      setIsLoadingMore(false);
    };
  }, [fetchVideos, setIsLoadingMore]);

  useEffect(() => {
    const onPullRefresh = async (event) => {
      const targetPath = event?.detail?.path;
      if (targetPath !== location.pathname) return;

      await fetchVideos({ page: 1, append: false, silent: true });
      event?.detail?.complete?.();
    };

    window.addEventListener("app:pull-refresh", onPullRefresh);
    return () => window.removeEventListener("app:pull-refresh", onPullRefresh);
  }, [location.pathname, fetchVideos]);

  const featured = !query && activeTag === "For You" ? videos[0] : null;
  const feed = featured ? videos.slice(1) : videos;

  return (
    <div className="discover-page">
      <header className={featured ? "sr-only" : "page-heading"}>
        <h1>{query ? "Search results" : "Discover"}</h1>
        {query && <p>Videos matching “{query}”</p>}
      </header>
      {featured && !loading && !error && <FeaturedVideo videos={videos} />}

      {!query && (
        <div className="topic-list" aria-label="Video topics">
          {tags.map((tag) => (
            <button key={tag} type="button" aria-pressed={activeTag === tag} onClick={() => {
              const next = new URLSearchParams(searchParams);
              if (tag === "For You") next.delete("tag");
              else next.set("tag", tag);
              setSearchParams(next, { replace: true });
            }}>
              {tag}
            </button>
          ))}
        </div>
      )}

      {loading ? <LoadingState label="Loading videos" variant="grid" /> : error ? (
        <EmptyState title={videos.length ? "Couldn’t load videos" : "No videos to display"} subtitle={error} />
      ) : (
        <>
          {feed.length > 0 && (
            <section aria-label={featured ? "Latest videos" : "Videos"}>
              {featured && (
                <div className="section-heading">
                  <h2>Latest videos</h2>
                  <div className="rail-controls">
                    <button aria-label="Scroll videos left" onClick={() => rail.current.scrollBy({ left: -rail.current.clientWidth })}><FiChevronLeft /></button>
                    <button aria-label="Scroll videos right" onClick={() => rail.current.scrollBy({ left: rail.current.clientWidth })}><FiChevronRight /></button>
                  </div>
                </div>
              )}
              <div ref={rail} className={featured ? "video-rail" : "video-grid"}>
                {feed.map((video) => <VideoCard key={video._id} video={video} />)}
              </div>
            </section>
          )}

          <div className="feed-end">
            {pageInfo.hasNextPage && (
              <button type="button" className="secondary-button" disabled={loadingMore}
                onClick={() => fetchVideos({ page: pageInfo.page + 1, append: true })}>
                {loadingMore ? "Loading…" : "Load more"} <FiArrowRight />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
