import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { s3, AWS_CONFIG } from "../config/s3.js";
import { videoQueue } from "../Queue/videoProcessor.queue.js";
import Video from "../models/video.models.js";
import { ApiError } from "../utils/api-utils/ApiError.js";
import logger from "../logger/logger.js";

const activeStates = ["queued", "processing", "transcoded"];
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const checkFileInS3 = async (fileKey) => {
    if (!fileKey) return false;

    try {
        const response = await s3.send(new HeadObjectCommand({
            Bucket: AWS_CONFIG.AWS_S3_BUCKET_NAME,
            Key: fileKey,
        }));

        return response.ContentLength > 0;
    } catch (error) {
        if (error.$metadata?.httpStatusCode === 404) return false;
        throw error;
    }
};

const finalizeUpload = async (video) => {
    if (activeStates.includes(video.encodingStatus) || video.encodingStatus === "ready") {
        return video;
    }

    if (video.encodingStatus !== "pending_upload") {
        throw new ApiError(409, "Upload is no longer active");
    }

    const videoUploaded = await checkFileInS3(video.videoFile);
    if (!videoUploaded) return null;

    const thumbnailUploaded = await checkFileInS3(video.thumbnail);
    if (!thumbnailUploaded) return null;

    const videoId = video._id.toString();
    const baseKey = `videos/${videoId}`;

    // The frontend and the recovery task can both verify the same upload.
    await videoQueue.add(
        "video-processing",
        {
            videoId,
            videoFileKey: video.videoFile,
        },
        {
            jobId: videoId,
            attempts: 5,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            removeOnComplete: { age: 7 * 24 * 60 * 60 },
            removeOnFail: { age: 7 * 24 * 60 * 60 },
        }
    );

    const hls = {
        masterUrl: `${baseKey}/hls/master.m3u8`,
        resolutions: {
            "1080p": { videoUrl: `${baseKey}/1080p.mp4` },
            "720p": { videoUrl: `${baseKey}/720p.mp4` },
            "360p": { videoUrl: `${baseKey}/360p.mp4` },
        },
    };

    const updatedVideo = await Video.findOneAndUpdate(
        { _id: videoId, encodingStatus: "pending_upload" },
        {
            $set: {
                hls,
                encodingStatus: "queued",
                nextUploadCheck: new Date(Date.now() + 30000),
            },
        },
        { new: true }
    );

    if (updatedVideo) return updatedVideo;
    return Video.findById(videoId);
};

const updateEncodingStatus = async (video, encodingStatus) => {
    await Video.updateOne(
        { _id: video._id, encodingStatus: video.encodingStatus },
        {
            $set: { encodingStatus },
            $unset: { nextUploadCheck: 1 },
        }
    );
};

const checkPendingUpload = async (video) => {
    const queuedVideo = await finalizeUpload(video);
    if (queuedVideo) return;

    const timeSinceUpload = Date.now() - video.createdAt;

    if (timeSinceUpload >= 24 * HOUR) {
        await updateEncodingStatus(video, "failed");
        return;
    }

    // A PUT started before the signed URL expired can still be running.
    if (timeSinceUpload > 5 * MINUTE) {
        await Video.updateOne(
            { _id: video._id, encodingStatus: "pending_upload" },
            { $set: { nextUploadCheck: new Date(Date.now() + 15 * MINUTE) } },
            { timestamps: false }
        );
    }
};

const checkUpload = async (video) => {
    if (video.encodingStatus === "pending_upload") {
        return checkPendingUpload(video);
    }

    const baseKey = `videos/${video._id}`;
    const masterUploaded = await checkFileInS3(`${baseKey}/hls/master.m3u8`);
    if (masterUploaded) {
        return updateEncodingStatus(video, "ready");
    }

    const encodingFailed = await checkFileInS3(`${baseKey}/encoding-failed.json`);
    if (encodingFailed) {
        return updateEncodingStatus(video, "failed");
    }

    const job = await videoQueue.getJob(video._id.toString());
    if (!job) {
        // Older jobs were removed as soon as ECS started.
        if (Date.now() - video.updatedAt > HOUR) {
            await Video.updateOne(
                { _id: video._id, encodingStatus: video.encodingStatus },
                { $set: { nextUploadCheck: null } },
                { timestamps: false }
            );
        }
        return;
    }

    const jobStatus = await job.getState();
    const encodingTimedOut = jobStatus === "completed" && job.finishedOn &&
        Date.now() - job.finishedOn > HOUR;

    if (jobStatus === "failed" || encodingTimedOut) {
        await updateEncodingStatus(video, "failed");
    }
};

const getNextUpload = async () => {
    const now = new Date();

    // Schedule the next check before reading S3 so another server won't pick the same video.
    return Video.findOneAndUpdate(
        {
            $or: [
                {
                    encodingStatus: { $in: ["pending_upload", ...activeStates] },
                    nextUploadCheck: { $lte: now },
                },
                {
                    encodingStatus: { $in: activeStates },
                    nextUploadCheck: { $exists: false },
                },
            ],
        },
        { $set: { nextUploadCheck: new Date(Date.now() + MINUTE) } },
        { sort: { nextUploadCheck: 1 }, new: false, timestamps: false }
    );
};

const startUploadRecovery = async () => {
    try {
        for (let i = 0; i < 25; i++) {
            const video = await getNextUpload();
            if (!video) break;

            try {
                await checkUpload(video);
            } catch (error) {
                logger.warn(`Error checking upload for video ${video._id}: ${error.message}`);
            }
        }
    } catch (error) {
        logger.error(`Error fetching pending uploads: ${error.message}`);
    } finally {
        setTimeout(startUploadRecovery, 15000).unref();
    }
};

export { activeStates, finalizeUpload, checkUpload, startUploadRecovery };
