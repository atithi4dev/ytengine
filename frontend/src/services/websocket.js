import { useUploadStore } from "../stores/uploadStore";

let wsConnection = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let subscribedVideos = new Set();

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;

const sendMessage = (type, videoId) => {
  if (wsConnection?.readyState !== WebSocket.OPEN) return;

  wsConnection.send(JSON.stringify({ type, videoId }));
};

const initializeWebSocket = () => {
  if (wsConnection || reconnectTimer || !subscribedVideos.size) return;
  if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) return;

  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const wsUrl = import.meta.env.VITE_WS_URL || `${protocol}://${window.location.hostname}:8080`;
  const socket = new WebSocket(wsUrl);
  wsConnection = socket;

  socket.onopen = () => {
    if (socket !== wsConnection) return;

    subscribedVideos.forEach((videoId) => {
      sendMessage("SUBSCRIBE_VIDEO", videoId);
    });
  };

  socket.onmessage = (event) => {
    if (socket !== wsConnection) return;

    try {
      const data = JSON.parse(event.data);
      const { videoId, type } = data;
      if (!subscribedVideos.has(videoId)) return;

      // The server can reject authentication after onopen.
      reconnectAttempts = 0;

      if (type === "VIDEO_PROCESSING_UPDATE") {
        useUploadStore.getState().updateProgress(videoId, data.payload);
      }

      if (type === "VIDEO_PROCESSING_FINISHED") {
        useUploadStore.getState().removeFromQueue(videoId);
      }
    } catch (error) {
      console.error("WebSocket message error", error);
    }
  };

  socket.onclose = (event) => {
    if (socket !== wsConnection) return;
    wsConnection = null;

    if (event.code === 1008) {
      reconnectAttempts = MAX_RECONNECT_ATTEMPTS;
      return;
    }

    reconnectAttempts++;
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) return;

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      initializeWebSocket();
    }, RECONNECT_DELAY);
  };
};

const closeWebSocket = () => {
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
  reconnectAttempts = 0;
  wsConnection?.close();
  wsConnection = null;
};

export const syncSubscriptions = (videoIds) => {
  const activeVideos = new Set(videoIds);

  subscribedVideos.forEach((videoId) => {
    if (!activeVideos.has(videoId)) {
      sendMessage("UNSUBSCRIBE_VIDEO", videoId);
    }
  });

  activeVideos.forEach((videoId) => {
    if (!subscribedVideos.has(videoId)) {
      sendMessage("SUBSCRIBE_VIDEO", videoId);
    }
  });

  subscribedVideos = activeVideos;

  if (subscribedVideos.size === 0) {
    closeWebSocket();
    return;
  }

  initializeWebSocket();
};
