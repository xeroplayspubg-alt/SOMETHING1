/**
 * Captures the current frame of a video element and returns it as a data URL.
 * @param videoEl The HTMLVideoElement to capture from.
 * @param scale A multiplier to scale the image down (e.g., 0.5 for half size) to reduce payload.
 * @returns A promise that resolves with the data URL (JPEG format).
 */
export async function captureVideoFrameToDataUrl(
    videoEl: HTMLVideoElement,
    scale = 0.5
): Promise<string> {
    if (videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
        return '';
    }
    const width = videoEl.videoWidth * scale;
    const height = videoEl.videoHeight * scale;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Could not get 2D context from canvas");
    }
    
    ctx.drawImage(videoEl, 0, 0, width, height);

    // Use JPEG for smaller file size, quality can be adjusted.
    return canvas.toDataURL("image/jpeg", 0.7);
}
