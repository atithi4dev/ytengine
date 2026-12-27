import { test } from "node:test";
import assert from "node:assert/strict";
import { useUploadStore } from "../src/stores/uploadStore.js";

test("refresh keeps live transfers, restores active jobs and removes stale progress", () => {
  const get = useUploadStore.getState;
  get().addToQueue("upload", { owner: "me", thumbnail: new Blob(["test"]) });
  get().syncUploadQueue("me", [{ _id: "job", encodingStatus: "queued" }], Date.now());
  assert.deepEqual(
    get().uploadQueue.map((v) => v.videoId),
    ["upload", "job"],
  );
  get().updateProgress("job", 60);
  get().syncUploadQueue("me", [], Date.now());
  assert.deepEqual(get().uploadProgress, {});
  assert.equal(get().uploadQueue[0].status, "uploading");
  get().removeFromQueue("upload", false);
  assert.deepEqual(get().uploadQueue, []);
});

test("late API responses cannot resurrect a finished job", () => {
  const active = [{ _id: "finished", encodingStatus: "queued" }];
  const get = useUploadStore.getState;
  get().syncUploadQueue("me", active, Date.now());
  get().removeFromQueue("finished");
  get().syncUploadQueue("me", active, Date.now());
  assert.deepEqual(get().uploadQueue, []);
});
