import { FiUploadCloud } from "react-icons/fi";
import { useMemo, useState, useRef } from "react";
import { useAuthStore } from "../stores/authStore";
import { useDropzone } from "react-dropzone";
import { getSignedUrls, verifyVideoUpload } from "../api";
import { useUploadStore } from "../stores/uploadStore";
import UploadQueue from "../components/UploadQueue";

const Upload = () => {
  const { user } = useAuthStore();
  const { addToQueue, markAsQueued, removeFromQueue } = useUploadStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  const submissionInProgressRef = useRef(false);

  const onDropVideo = (acceptedFiles) => {
    if (acceptedFiles?.[0]) setVideoFile(acceptedFiles[0]);
  };

  const onDropThumbnail = (acceptedFiles) => {
    if (acceptedFiles?.[0]) setThumbnail(acceptedFiles[0]);
  };

  const videoDropzone = useDropzone({
    onDrop: onDropVideo,
    multiple: false,
    accept: { "video/*": [] },
  });

  const thumbDropzone = useDropzone({
    onDrop: onDropThumbnail,
    multiple: false,
    accept: { "image/*": [] },
  });

  const canSubmit = useMemo(
    () => title.trim() && description.trim() && thumbnail && videoFile,
    [title, description, thumbnail, videoFile]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (submissionInProgressRef.current) {
      console.warn("Upload already in progress, ignoring duplicate submission");
      return;
    }
    
    if (!canSubmit) return;

    submissionInProgressRef.current = true;
    setSubmitting(true);
    setError("");

    let videoId;
    let filesUploaded = false;

    try {
      const signedUrlsResponse = await getSignedUrls(
        videoFile.name,
        thumbnail.name,
        title,
        description,
        videoFile.type,
        thumbnail.type
      );
      
      const { videoUploadUrl, thumbnailUploadUrl } = signedUrlsResponse.data.data;
      videoId = signedUrlsResponse.data.data.videoId;

      if (!videoUploadUrl || !thumbnailUploadUrl || !videoId) {
        throw new Error("Failed to get signed URLs");
      }

      // Add video to upload queue
      console.log(`✅ Got videoId from backend: ${videoId}`);
      addToQueue(videoId, {
        title,
        owner: user?._id,
        thumbnail,
      });
      console.log(`✅ Added to upload queue: ${videoId}`);

      const videoUploadResponse = await fetch(videoUploadUrl, {
        method: "PUT",
        body: videoFile,
        headers: {
          "Content-Type": videoFile.type,
        },
      });

      if (!videoUploadResponse.ok) {
        throw new Error("Failed to upload video to S3");
      }

      const thumbnailUploadResponse = await fetch(thumbnailUploadUrl, {
        method: "PUT",
        body: thumbnail,
        headers: {
          "Content-Type": thumbnail.type,
        },
      });

      if (!thumbnailUploadResponse.ok) {
        throw new Error("Failed to upload thumbnail to S3");
      }

      filesUploaded = true;
      await verifyVideoUpload(videoId);
      markAsQueued(videoId);
    } catch (uploadError) {
      if (videoId) removeFromQueue(videoId, false);
      if (filesUploaded) {
        setError("Files uploaded. The server will retry verification automatically.");
      } else {
        setError(uploadError?.response?.data?.message || uploadError.message || "Upload failed.");
      }
    } finally {
      submissionInProgressRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="page-heading">
        <h1>Upload video</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Choose your video and thumbnail, then add the details viewers will see.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="panel space-y-5 p-6"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter video title"
              className="form-field"
            />
          </label>

          <label className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            Description
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter video description"
              className="form-field"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <DropzoneCard
            title="Video file"
            subtitle="MP4, MOV or WEBM"
            file={videoFile}
            dropzone={videoDropzone}
          />

          <DropzoneCard
            title="Thumbnail"
            subtitle="JPG or PNG"
            file={thumbnail}
            dropzone={thumbDropzone}
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="primary-button"
        >
          {submitting ? "Uploading..." : "Upload"}
        </button>
      </form>

      {/* Upload Queue Section */}
      <UploadQueue />
    </div>
  )
}

function DropzoneCard({ title, subtitle, file, dropzone }) {
  const { getRootProps, getInputProps, isDragActive } = dropzone;

  return (
    <div
      {...getRootProps()}
      className={isDragActive ? "upload-dropzone is-active" : "upload-dropzone"}
    >
      <input {...getInputProps({ "aria-label": title })} />
      <FiUploadCloud aria-hidden="true" />
      <p className="font-semibold text-slate-700 dark:text-slate-100">{title}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{file?.name || "Drag & drop or click to select"}</p>
    </div>
  );
}

export default Upload