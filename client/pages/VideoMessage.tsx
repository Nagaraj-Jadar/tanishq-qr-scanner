import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { API_BASE_URL } from "@/config/api";
import { useVideo } from "@/contexts/VideoContext";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";
import ShareButton from "@/components/ShareButton";

export default function VideoMessage() {
  const { setGreetingId, setRecordedVideoUrl } = useVideo();
  const location = useLocation();
  const {
    name: stateName,
    message: stateMessage,
    hasVideo: stateHasVideo,
    uploaded: stateUploaded,
  } = location.state || {};

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const didFetchRef = useRef(false);

  const params = new URLSearchParams(window.location.search);
  const greetingId = params.get("greetingId") || params.get("qrId");
  const videoUploadExists = stateHasVideo ?? stateUploaded;
  const name = stateName;
  const message = stateMessage;
  const displayName = name || "Someone";

  const fetchVideoUrl = async () => {
    try {
      setVideoUrl(null);
      setRecordedVideoUrl(null);

      console.log("Greeting ID:", greetingId);
      console.log("API BASE URL:", API_BASE_URL);

      const endpoint = `${API_BASE_URL}/greetings/${greetingId}/video-url`;
      console.log("Video URL endpoint:", endpoint);

      const response = await fetch(endpoint);
      console.log("Video API status:", response.status);

      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non JSON response:", text);
        throw new Error("Video API returned non-JSON response");
      }

      const data = await response.json();
      console.log("Video API response:", data);
      console.log("Final videoUrl:", data.videoUrl);

      if (!response.ok || !data.success || !data.videoUrl) {
        throw new Error(data.error || "Video URL not available");
      }

      setVideoUrl(String(data.videoUrl));
      setRecordedVideoUrl(data.videoUrl);
      setGreetingId(greetingId);
    } catch (err) {
      console.error("Video fetch error:", err);
      setVideoUrl(null);
    }
  };

  useEffect(() => {
    if (!greetingId) {
      return;
    }

    if (videoUploadExists === false) {
      return;
    }

    if (didFetchRef.current) return;

    didFetchRef.current = true;

    fetchVideoUrl();
  }, [greetingId]);

  // Dynamic font size based on message length
  const getMessageFontSize = () => {
    if (!message) return "text-base sm:text-lg";
    const length = message.length;
    if (length < 50) return "text-lg sm:text-xl";
    if (length < 100) return "text-base sm:text-lg";
    if (length < 150) return "text-sm sm:text-base";
    return "text-sm";
  };

  return (
    <div className="relative h-screen bg-white text-tanishq-primary-500 overflow-hidden max-w-md mx-auto flex flex-col">
      <BackgroundGradients />

      {/* Logo */}
      <div className="relative z-10 flex justify-center pt-2 flex-shrink-0">
        <TanishqLogo className="w-20 h-12 sm:w-24 sm:h-16 text-tanishq-primary-500" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center px-4 sm:px-6 flex-1 min-h-0">
        {/* Title */}
        <h1 className="text-base sm:text-lg md:text-xl text-center text-tanishq-primary-500 font-fraunces font-normal leading-[128%] tracking-[-0.4px] capitalize max-w-[280px] sm:max-w-[300px] mb-2 flex-shrink-0">
          {displayName} Just Shared Something Special - Just For You!
        </h1>

        {/* Video - Dynamic sizing to fit viewport */}
        <div
          className="relative z-10 mb-2"
          style={{
            width: "min(78vw, 320px, calc((100vh - 190px) * 9 / 16))",
          }}
        >
          <div
            className="w-full bg-black shadow-xl"
            style={{
              aspectRatio: "9 / 16",
              borderRadius: "24px",
              overflow: "hidden",
            }}
          >
            {videoUrl ? (
              <video
                key={videoUrl}
                controls
                playsInline
                preload="metadata"
                src={videoUrl}
                className="block h-full w-full bg-black"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  backgroundColor: "#000",
                }}
              />
            ) : null}
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="flex flex-col items-center max-w-[280px] sm:max-w-[300px] mb-2 px-2 flex-shrink-0">
            <div className="relative flex items-start justify-center w-full">
              <svg
                className="w-3 h-2 sm:w-3.5 sm:h-2.5 text-tanishq-primary-500 opacity-50 flex-shrink-0 mr-1 mt-0.5"
                viewBox="0 0 24 20"
                fill="currentColor"
              >
                <path d="M6 0C2.5 1.5 0 4.5 0 8.5c0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2C8.5 2.8 9 1 10.5 0H6zm13 0c-3.5 1.5-6 4.5-6 8.5 0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2.6-1.5 1.1-3.3 2.6-4.3H19z"/>
              </svg>
              
              <p className={`${getMessageFontSize()} text-center text-tanishq-primary-500 font-fraunces font-normal leading-[130%] tracking-[-0.02em] flex-1`}>
                {message}
              </p>

              <svg
                className="w-3 h-2 sm:w-3.5 sm:h-2.5 text-tanishq-primary-500 opacity-50 flex-shrink-0 ml-1 mt-0.5 rotate-180"
                viewBox="0 0 24 20"
                fill="currentColor"
              >
                <path d="M6 0C2.5 1.5 0 4.5 0 8.5c0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2C8.5 2.8 9 1 10.5 0H6zm13 0c-3.5 1.5-6 4.5-6 8.5 0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2.6-1.5 1.1-3.3 2.6-4.3H19z"/>
              </svg>
            </div>
          </div>
        )}

        {/* Share Button */}
        {greetingId && (
          <div className="flex justify-center pb-4 flex-shrink-0">
            <ShareButton greetingId={greetingId} />
          </div>
        )}
      </div>
    </div>
  );
}
