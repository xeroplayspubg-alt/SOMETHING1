import React, { useRef, useState, useEffect } from "react";
import { captureVideoFrameToDataUrl } from '../utils/canvasUtils';
import { screenShareService } from '../services/screenShareService';
import { geminiService } from '../services/geminiService';
import { currentUser } from "../constants";
import type { ScreenAnalysis } from "../types";
import AIContextPane from "./AIContextPane";

interface CircleScreenShareProps {
    circleId: string;
}

const CircleScreenShare: React.FC<CircleScreenShareProps> = ({ circleId }) => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    const [aiContext, setAiContext] = useState<ScreenAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const intervalRef = useRef<number | null>(null);
    const { id: userId } = currentUser;

    const startShare = async () => {
        try {
            // Using getDisplayMedia for screen sharing
            const mediaStream = await navigator.mediaDevices.getDisplayMedia({
                video: { mediaSource: "screen" } as any,
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setIsSharing(true);

            // Handle when the user stops sharing via the browser's native UI
            mediaStream.getVideoTracks()[0].onended = () => stopShare();

            // Periodic snapshot -> publish -> analyze
            intervalRef.current = window.setInterval(async () => {
                if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;
                
                setIsAnalyzing(true);
                try {
                    const dataUrl = await captureVideoFrameToDataUrl(videoRef.current, 0.4);
                    // Publish to other tabs/users (mocked)
                    screenShareService.publishFrame({ circleId, sharerId: userId, frameDataUrl: dataUrl, timestamp: Date.now() });

                    // Local AI analysis
                    const analysis = await geminiService.analyzeScreen(dataUrl);
                    setAiContext(analysis);
                } catch (e) {
                    console.error("Error during frame analysis:", e);
                } finally {
                    setIsAnalyzing(false);
                }
            }, 8000); // every 8 seconds to manage API calls and performance
        } catch (err) {
            console.error("Screen share canceled or failed", err);
            setIsSharing(false);
        }
    };

    const stopShare = () => {
        stream?.getTracks().forEach((track) => track.stop());
        setStream(null);
        setIsSharing(false);
        setAiContext(null);
        if (intervalRef.current) {
            window.clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    useEffect(() => {
        // Cleanup on component unmount
        return () => stopShare();
    }, []);

    return (
        <div className="p-4 md:p-6 h-full flex flex-col">
            <div className="flex-shrink-0 mb-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    {!isSharing ? (
                        <button onClick={startShare} className="bg-primary text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-primary/90">
                            Start Screen Share
                        </button>
                    ) : (
                        <button onClick={stopShare} className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-red-600">
                            Stop Sharing
                        </button>
                    )}
                     <p className="text-sm text-gray-600 dark:text-gray-400">
                        {isSharing 
                            ? "You are sharing your screen. Snapshots are analyzed by AI to provide context." 
                            : "Share your screen to get live AI-powered study assistance."}
                    </p>
                </div>
                <div className="mt-2 p-2 text-xs bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 rounded-md">
                    <strong>Privacy Note:</strong> Screen sharing is local. AI analysis may send snapshots to the Gemini API. Do not share sensitive information.
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
                <div className="lg:col-span-2 bg-black rounded-lg overflow-hidden flex items-center justify-center">
                    {isSharing ? (
                         <video ref={videoRef} autoPlay muted className="w-full h-full object-contain" />
                    ): (
                        <div className="text-gray-400">Your screen share preview will appear here.</div>
                    )}
                </div>
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg p-4 overflow-y-auto">
                    <AIContextPane context={aiContext} isLoading={isAnalyzing} />
                </div>
            </div>
        </div>
    );
};

export default CircleScreenShare;
