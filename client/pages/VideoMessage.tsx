import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useVideo } from "@/contexts/VideoContext";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";

export default function VideoMessage() {
  const navigate = useNavigate();
  const { recordedVideoUrl, recordedVideoBlob } = useVideo();
  const location = useLocation();
  const { name, message } = location.state || {};

  // Redirect if no video URL is available
  useEffect(() => {
    if (!recordedVideoUrl && !recordedVideoBlob) {
      navigate("/");
    }
  }, [recordedVideoUrl, recordedVideoBlob, navigate]);

  // Dynamic font size based on message length
  const getMessageFontSize = () => {
    if (!message) return "text-lg";
    const length = message.length;
    if (length < 50) return "text-xl sm:text-2xl";
    if (length < 100) return "text-lg sm:text-xl";
    if (length < 150) return "text-base sm:text-lg";
    return "text-sm sm:text-base";
  };

  return (
    <div className="relative min-h-screen bg-white text-tanishq-primary-500 overflow-hidden max-w-md mx-auto">
      <BackgroundGradients />

      <div className="relative z-10 flex justify-center pt-6 mb-8">
        <TanishqLogo className="w-32 h-24 text-tanishq-primary-500" />
      </div>

      <div className="relative z-10 flex flex-col items-center px-6">
        <h1 className="text-xl sm:text-2xl text-center text-tanishq-primary-500 font-fraunces font-normal leading-[128%] tracking-[-0.4px] capitalize max-w-[320px] mb-8">
          {name} Just Shared Something Special—Just For You!
        </h1>

        <div className="relative w-full max-w-[280px] aspect-[9/16] mb-8">
          <div className="w-full h-full relative z-10 rounded-[25px] overflow-hidden bg-black shadow-xl">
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

        {message && (
          <div className="flex flex-col items-center max-w-[320px] mb-8 px-4">
            {/* Message with inline quote decoration */}
            <div className="relative flex items-start justify-center w-full">
              {/* Opening quote - positioned at top left of message */}
              <svg
                className="w-4 h-3 text-tanishq-primary-500 opacity-50 flex-shrink-0 mr-1 mt-1"
                viewBox="0 0 24 20"
                fill="currentColor"
              >
                <path d="M6 0C2.5 1.5 0 4.5 0 8.5c0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2C8.5 2.8 9 1 10.5 0H6zm13 0c-3.5 1.5-6 4.5-6 8.5 0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2.6-1.5 1.1-3.3 2.6-4.3H19z"/>
              </svg>
              
              {/* Message text with dynamic sizing */}
              <p className={`${getMessageFontSize()} text-center text-tanishq-primary-500 font-fraunces font-normal leading-[140%] tracking-[-0.02em] flex-1`}>
                {message}
              </p>

              {/* Closing quote - positioned at top right, same level as opening quote */}
              <svg
                className="w-4 h-3 text-tanishq-primary-500 opacity-50 flex-shrink-0 ml-1 mt-1 rotate-180"
                viewBox="0 0 24 20"
                fill="currentColor"
              >
                <path d="M6 0C2.5 1.5 0 4.5 0 8.5c0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2C8.5 2.8 9 1 10.5 0H6zm13 0c-3.5 1.5-6 4.5-6 8.5 0 2.8 2.2 5 5 5 2.8 0 5-2.2 5-5 0-1.7-.8-3.2-2.1-4.2.6-1.5 1.1-3.3 2.6-4.3H19z"/>
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}