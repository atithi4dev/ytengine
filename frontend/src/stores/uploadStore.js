import { create } from "zustand";

// Older versions saved uploads before the files reached S3.
try {
  if (typeof window !== "undefined") {
    localStorage.removeItem("uploadStore");
  }
} catch (error) {
  console.warn("Could not clear old uploads", error);
}

const clearThumbnail = (video) => {
  if (video?.thumbnailDataUrl?.startsWith("blob:")) {
    URL.revokeObjectURL(video.thumbnailDataUrl);
  }
};

export const useUploadStore = create((set) => ({
  uploadQueue: [],
  uploadProgress: {},
  dismissedVideos: new Set(),

  addToQueue: (videoId, videoData) => {
    const video = {
      videoId,
      title: videoData.title,
      owner: videoData.owner,
      status: "uploading",
      thumbnailDataUrl: URL.createObjectURL(videoData.thumbnail),
    };

    set((state) => ({
      uploadQueue: [...state.uploadQueue, video],
    }));
  },

  syncUploadQueue: (userId, videos, requestTime) => {
    set((state) => {
      const activeVideoIds = new Set(videos.map((video) => video._id));
      const uploadProgress = { ...state.uploadProgress };
      const uploadQueue = [];

      for (const video of state.uploadQueue) {
        // A new upload can finish while the active uploads request is in flight.
        const uploading = video.status === "uploading" || video.verifiedAt >= requestTime;

        if (video.owner !== userId || uploading || activeVideoIds.has(video.videoId)) {
          uploadQueue.push(video);
          continue;
        }

        clearThumbnail(video);
        delete uploadProgress[video.videoId];
      }

      const queuedVideoIds = new Set(uploadQueue.map((video) => video.videoId));

      for (const video of videos) {
        if (queuedVideoIds.has(video._id) || state.dismissedVideos.has(video._id)) {
          continue;
        }

        uploadQueue.push({
          videoId: video._id,
          title: video.title,
          owner: userId,
          thumbnailDataUrl: video.thumbnail,
          status: video.encodingStatus,
        });
      }

      return { uploadQueue, uploadProgress };
    });
  },

  markAsQueued: (videoId) => {
    set((state) => ({
      uploadQueue: state.uploadQueue.map((video) => {
        if (video.videoId !== videoId) return video;
        return { ...video, status: "queued", verifiedAt: Date.now() };
      }),
    }));
  },

  updateProgress: (videoId, progress) => {
    set((state) => ({
      uploadProgress: {
        ...state.uploadProgress,
        [videoId]: Math.min(progress, 100),
      },
    }));
  },

  removeFromQueue: (videoId, dismiss = true) => {
    set((state) => {
      const video = state.uploadQueue.find((video) => video.videoId === videoId);
      clearThumbnail(video);

      const uploadProgress = { ...state.uploadProgress };
      delete uploadProgress[videoId];

      const dismissedVideos = new Set(state.dismissedVideos);
      if (dismiss) dismissedVideos.add(videoId);

      return {
        uploadQueue: state.uploadQueue.filter((video) => video.videoId !== videoId),
        uploadProgress,
        dismissedVideos,
      };
    });
  },
}));
