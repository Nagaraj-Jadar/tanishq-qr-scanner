import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useVideo } from "@/contexts/VideoContext";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";
import ShareButton from "@/components/ShareButton";
import { fetchGreetingData } from "@/lib/api";

export default function VideoMessage() {
  const navigate = useNavigate();
  const { recordedVideoUrl, recordedVideoBlob, greetingId: contextGreetingId, setGreetingId, setRecordedVideoUrl } = useVideo();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { name: stateName, message: stateMessage, greetingId: stateGreetingId, videoUrl: stateVideoUrl } = location.state || {};
  
  // State for fetched data from the backend.
  const [fetchedData, setFetchedData] = useState<{ name?: string; message?: string } | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(stateVideoUrl || null);
  const [isLoading, setIsLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  
  // Get greetingId from URL params, state, or context (priority: URL > state > context)
  const urlGreetingId = searchParams.get('greetingId');
  const greetingId = urlGreetingId || stateGreetingId || contextGreetingId;
  
  // Use backend data first, with navigation state as a fast fallback.
  const name = fetchedData?.name || stateName;
  const message = fetchedData?.message || stateMessage;
  const displayName = name || "Someone";

  // Keep local previews working when there is no greeting ID to fetch.
  useEffect(() => {
    if (!greetingId && recordedVideoUrl) {
      setVideoUrl(recordedVideoUrl);
    }
  }, [greetingId, recordedVideoUrl]);

  // Fetch greeting data for any greeting ID and use the signed videoUrl returned by the backend.
  useEffect(() => {
    let isCurrent = true;

    const loadGreetingData = async () => {
      if (!greetingId) {
        return;
      }

      setIsLoading(true);
      setPageError(null);

      try {
        const data = await fetchGreetingData(greetingId);
        if (!isCurrent) {
          return;
        }

        setFetchedData({ name: data.name, message: data.message });

        const signedVideoUrl = data.videoUrl || stateVideoUrl;

        if (!signedVideoUrl) {
          setVideoUrl(null);
          setRecordedVideoUrl(null);
          setPageError("This greeting does not have a playable video link yet.");
          return;
        }

        setVideoUrl(signedVideoUrl);
        setRecordedVideoUrl(signedVideoUrl);
        setGreetingId(greetingId);
      } catch (error) {
        if (!isCurrent) {
          return;
        }

        console.error("Failed to fetch greeting data:", error);
        if (stateVideoUrl) {
          setVideoUrl(stateVideoUrl);
          setRecordedVideoUrl(stateVideoUrl);
        } else {
          setVideoUrl(null);
          setPageError("We could not load this greeting. Please check the link and try again.");
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    loadGreetingData();

    return () => {
      isCurrent = false;
    };
  }, [greetingId, stateVideoUrl]);

  // Sync greetingId from state to context if needed
  useEffect(() => {
    if (stateGreetingId && !contextGreetingId) {
      console.log('Syncing greetingId from navigation state to context:', stateGreetingId);
      setGreetingId(stateGreetingId);
    }
  }, [stateGreetingId, contextGreetingId, setGreetingId]);

  // Debug logging for greetingId
  useEffect(() => {
    console.log('VideoMessage - URL greetingId:', urlGreetingId);
    console.log('VideoMessage - Context greetingId:', contextGreetingId);
    console.log('VideoMessage - State greetingId:', stateGreetingId);
    console.log('VideoMessage - Final greetingId:', greetingId);
    console.log('VideoMessage - Will show share button:', !!greetingId);
  }, [urlGreetingId, contextGreetingId, stateGreetingId, greetingId]);

  // Redirect if no video URL is available and there is no greeting ID to fetch.
  useEffect(() => {
    if (!videoUrl && !recordedVideoBlob && !greetingId && !isLoading) {
      navigate("/");
    }
  }, [videoUrl, recordedVideoBlob, greetingId, isLoading, navigate]);

  // Dynamic font size based on message length
  const getMessageFontSize = () => {
    if (!message) return "text-base sm:text-lg";
    const length = message.length;
    if (length < 50) return "text-lg sm:text-xl";
    if (length < 100) return "text-base sm:text-lg";
    if (length < 150) return "text-sm sm:text-base";
    return "text-sm";
  };

  // Show loading state when fetching from URL
  if (isLoading) {
    return (
      <div className="relative min-h-screen bg-white text-tanishq-primary-500 overflow-hidden max-w-md mx-auto flex items-center justify-center">
        <BackgroundGradients />
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-tanishq-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-tanishq-primary-500">Loading your message...</p>
        </div>
      </div>
    );
  }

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
        <div className="relative w-full max-w-[250px] sm:max-w-[280px] md:max-w-[320px] flex-1 min-h-0 max-h-[60vh] mb-2">
          <div className="w-full h-full relative z-10 rounded-[20px] sm:rounded-[25px] overflow-hidden bg-black shadow-xl" style={{ aspectRatio: '9/16', maxHeight: '100%', margin: '0 auto' }}>
            {videoUrl && !pageError ? (
              <video
                src={videoUrl}
                className="w-full h-full object-cover"
                controls
                autoPlay
                playsInline
                controlsList="nodownload"
                title="Video message"
                onError={() => {
                  setVideoUrl(null);
                  setPageError("We could not play this video. The secure link may have expired.");
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-tanishq-primary-25">
                <p className="text-tanishq-primary-500 text-center px-4">
                  {pageError || "Loading video..."}
                </p>
              </div>
            )}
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
