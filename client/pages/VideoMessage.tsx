import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useVideo } from "@/contexts/VideoContext";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";
import ShareButton from "@/components/ShareButton";
import axios from "axios";

export default function VideoMessage() {
  const navigate = useNavigate();
  const { recordedVideoUrl, recordedVideoBlob, greetingId: contextGreetingId, setGreetingId, setRecordedVideoUrl } = useVideo();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { name: stateName, message: stateMessage, greetingId: stateGreetingId } = location.state || {};
  
  // State for fetched data (when coming from shared link redirect)
  const [fetchedData, setFetchedData] = useState<{ name?: string; message?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Get greetingId from URL params, state, or context (priority: URL > state > context)
  const urlGreetingId = searchParams.get('greetingId');
  const greetingId = urlGreetingId || stateGreetingId || contextGreetingId;
  
  // Use data from state first, then fetched data
  const name = stateName || fetchedData?.name;
  const message = stateMessage || fetchedData?.message;

  // Fetch greeting data when coming from shared link redirect (URL has greetingId but no state)
  useEffect(() => {
    const fetchGreetingData = async () => {
      if (urlGreetingId && !stateName && !stateMessage) {
        setIsLoading(true);
        try {
          // Fetch greeting data from /data endpoint
          const dataRes = await axios.get(
            `https://celebrations.tanishq.co.in/greetings/${urlGreetingId}/data`
          );
          setFetchedData({ name: dataRes.data.name, message: dataRes.data.message });
          
          // Fetch video URL
          const videoRes = await axios.get(
            `https://celebrations.tanishq.co.in/greetings/${urlGreetingId}/video-url`
          );
          setRecordedVideoUrl(videoRes.data.videoUrl);
          setGreetingId(urlGreetingId);
        } catch (error) {
          console.error('Failed to fetch greeting data:', error);
          navigate('/');
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchGreetingData();
  }, [urlGreetingId, stateName, stateMessage, setRecordedVideoUrl, setGreetingId, navigate]);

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

  // Redirect if no video URL is available and not loading from URL
  useEffect(() => {
    if (!recordedVideoUrl && !recordedVideoBlob && !urlGreetingId && !isLoading) {
      navigate("/");
    }
  }, [recordedVideoUrl, recordedVideoBlob, urlGreetingId, isLoading, navigate]);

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
          {name} Just Shared Something Special—Just For You!
        </h1>

        {/* Video - Dynamic sizing to fit viewport */}
        <div className="relative w-full max-w-[250px] sm:max-w-[280px] md:max-w-[320px] flex-1 min-h-0 max-h-[60vh] mb-2">
          <div className="w-full h-full relative z-10 rounded-[20px] sm:rounded-[25px] overflow-hidden bg-black shadow-xl" style={{ aspectRatio: '9/16', maxHeight: '100%', margin: '0 auto' }}>
            {recordedVideoUrl ? (
              <video
                src={recordedVideoUrl}
                className="w-full h-full object-cover"
                controls
                autoPlay
                playsInline
                controlsList="nodownload"
                title="Video message"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-tanishq-primary-25">
                <p className="text-tanishq-primary-500 text-center px-4">
                  Loading video...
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