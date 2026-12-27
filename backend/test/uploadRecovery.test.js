// node --experimental-test-module-mocks --test test/uploadRecovery.test.js
import { test, mock } from "node:test";
import assert from "node:assert/strict";

const s3 = { send: mock.fn() };
const videoQueue = { add: mock.fn(), getJob: mock.fn() };
const Video = { findOneAndUpdate: mock.fn(), updateOne: mock.fn(), findById: mock.fn() };
mock.module("../src/config/s3.js", {
  namedExports: { s3, AWS_CONFIG: { AWS_S3_BUCKET_NAME: "test" } },
});
mock.module("../src/Queue/videoProcessor.queue.js", { namedExports: { videoQueue } });
mock.module("../src/models/video.models.js", { defaultExport: Video });
mock.module("../src/logger/logger.js", { defaultExport: console });
const { finalizeUpload, checkUpload } = await import("../src/services/uploadRecovery.js");
const video = {
  _id: "abc",
  encodingStatus: "pending_upload",
  videoFile: "video",
  thumbnail: "thumb",
  createdAt: new Date(),
};
const missing = Object.assign(new Error("missing"), { $metadata: { httpStatusCode: 404 } });
const present = { ContentLength: 99 };

test("missing thumbnail cannot start ingestion, expired partial upload fails", async () => {
  s3.send.mock.mockImplementation(({ input }) => {
    if (input.Key === "thumb") throw missing;
    return present;
  });
  await checkUpload(video);
  assert.equal(Video.updateOne.mock.callCount(), 0);
  await checkUpload({ ...video, createdAt: new Date(0) });
  assert.equal(Video.updateOne.mock.calls[0].arguments[1].$set.encodingStatus, "failed");
  assert.equal(videoQueue.add.mock.callCount(), 0);
});

test("S3 outages and queue failures keep the upload retryable", async () => {
  s3.send.mock.mockImplementation(() => {
    throw new Error("offline");
  });
  await assert.rejects(checkUpload(video), /offline/);
  s3.send.mock.mockImplementation(() => present);
  videoQueue.add.mock.mockImplementation(() => {
    throw new Error("redis");
  });
  await assert.rejects(finalizeUpload(video), /redis/);
  assert.equal(Video.findOneAndUpdate.mock.callCount(), 0);
});

test("sweep and PATCH use the same job ID and only transition pending uploads", async () => {
  const queued = { ...video, encodingStatus: "queued" };
  const ids = [];
  videoQueue.add.mock.mockImplementation((name, data, options) => ids.push(options.jobId));
  Video.findOneAndUpdate.mock.mockImplementation((filter, update) => {
    assert.equal(filter.encodingStatus, "pending_upload");
    assert.equal(update.$set.encodingStatus, "queued");
    return queued;
  });
  await Promise.all([checkUpload(video), finalizeUpload(video)]);
  await finalizeUpload(queued);
  assert.deepEqual(ids, ["abc", "abc"]);
});

test("final status survives missed websocket events", async () => {
  for (const [file, status] of [
    ["master.m3u8", "ready"],
    ["encoding-failed.json", "failed"],
  ]) {
    s3.send.mock.mockImplementation(({ input }) => {
      if (input.Key.endsWith(file)) return present;
      throw missing;
    });
    await checkUpload({ ...video, encodingStatus: "queued" });
    assert.equal(Video.updateOne.mock.calls.at(-1).arguments[1].$set.encodingStatus, status);
  }
});
