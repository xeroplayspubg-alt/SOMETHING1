import type { SharedFramePayload } from '../types';

const CHANNEL_NAME = "studycircle_screenshare";
const bc = new BroadcastChannel(CHANNEL_NAME);

/**
 * Publishes a captured screen frame to all other listening tabs/contexts.
 * @param payload The shared frame data.
 */
export function publishFrame(payload: SharedFramePayload) {
  bc.postMessage(payload);
}

/**
 * Subscribes to screen share frames for a specific circle.
 * @param circleId The ID of the circle to listen for frames from.
 * @param callback The function to call when a new frame is received.
 * @returns An unsubscribe function to clean up the listener.
 */
export function subscribeToFrames(
    circleId: string,
    callback: (payload: SharedFramePayload) => void
): () => void {
  const messageListener = (event: MessageEvent) => {
    const payload = event.data as SharedFramePayload;
    // Ensure the message is a valid payload and for the correct circle
    if (payload?.circleId === circleId && payload.frameDataUrl) {
      callback(payload);
    }
  };

  bc.addEventListener("message", messageListener);

  // Return a function to remove the event listener
  return () => {
    bc.removeEventListener("message", messageListener);
  };
}

export const screenShareService = {
    publishFrame,
    subscribeToFrames,
};
