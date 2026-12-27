import { useEffect, useMemo } from "react";
import { useUploadStore } from "../stores/uploadStore";
import { syncSubscriptions } from "../services/websocket";
import { useAuthStore } from "../stores/authStore";
import { getActiveUploads } from "../api/video.api";

export default function UploadQueue() {
  const { user } = useAuthStore();
  const userId = user?._id;
  const { uploadQueue, uploadProgress, syncUploadQueue, removeFromQueue } = useUploadStore();

  const userUploads = useMemo(() => {
    if (!userId) return [];
    return uploadQueue.filter((video) => video.owner === userId);
  }, [uploadQueue, userId]);

  useEffect(() => {
    if (!userId) return;

    let isMounted = true;
    let timer;

    const fetchActiveUploads = async () => {
      const requestTime = Date.now();

      try {
        const res = await getActiveUploads();
        if (isMounted) {
          syncUploadQueue(userId, res.data.data, requestTime);
        }
      } catch (error) {
        console.error("Error fetching active uploads", error);
      } finally {
        if (isMounted) {
          timer = setTimeout(fetchActiveUploads, 30000);
        }
      }
    };

    fetchActiveUploads();

    return () => {
      isMounted = false;
      clearTimeout(timer);
      syncSubscriptions([]);
    };
  }, [userId, syncUploadQueue]);

  useEffect(() => {
    const videoIds = userUploads.map((video) => video.videoId);
    syncSubscriptions(videoIds);
  }, [userUploads]);

  const clearAll = () => {
    userUploads.forEach((video) => removeFromQueue(video.videoId));
  };

  return (
    <div className="mt-8 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Upload Progress
        </h3>
        {userUploads.length > 0 && (
          <button
            onClick={clearAll}
            className="secondary-button"
          >
            Hide all
          </button>
        )}
      </div>
      
      {userUploads.length === 0 ? (
        <div className="panel p-6 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No uploads in progress. Start uploading to see progress here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {userUploads.map((video) => {
            const progress = uploadProgress[video.videoId] || 0;
            const uploading = video.status === "uploading";

            return (
              <div
                key={video.videoId}
                className="panel overflow-hidden"
              >
                {/* Thumbnail */}
                <div className="relative w-full aspect-video bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  {video.thumbnailDataUrl ? (
                    <img
                      src={video.thumbnailDataUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  )}
                  
                  {/* Progress bar overlay */}
                  <div role="progressbar" aria-label={`Processing ${video.title}`}
                    aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploading ? undefined : Math.round(progress)}
                    className="absolute bottom-0 left-0 right-0 h-1 bg-slate-300 dark:bg-slate-700">
                    <div
                      className="h-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${Math.round(progress)}%` }}
                    />
                  </div>
                </div>

                {/* Content */}
                <div className="p-3 space-y-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                      {video.title}
                    </h4>
                  </div>
                  
                  {/* Progress percentage */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {uploading ? "Uploading files" : "Processing"}
                    </span>
                    <span className="text-xs font-semibold text-[var(--accent-ink)]">
                      {!uploading && `${Math.round(progress)}%`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
