import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVideo } from "@/contexts/VideoContext";
import StatusBar from "@/components/StatusBar";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";

export default function VideoMessage() {
  const navigate = useNavigate();
  const { recordedVideoUrl, recordedVideoBlob } = useVideo();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Redirect if no video recorded
  useEffect(() => {
    if (!recordedVideoUrl && !recordedVideoBlob) {
      navigate("/recording");
    }
  }, [recordedVideoUrl, recordedVideoBlob, navigate]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="relative min-h-screen bg-white text-tanishq-primary-500 overflow-hidden max-w-md mx-auto">
      {/* Background gradients */}
      <BackgroundGradients />

      {/* Status bar */}
      <StatusBar />

      {/* Logo */}
      <div className="relative z-10 flex justify-center pt-4 mb-6">
        <TanishqLogo className="w-36 h-28 text-tanishq-primary-500" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center px-8">
        {/* Heading */}
        <h1 className="text-2xl text-center text-tanishq-primary-500 font-fraunces font-normal leading-[128%] tracking-[-0.48px] capitalize max-w-[326px] mb-6">
          Gowri Just Shared Something Special—Just For You!
        </h1>

        {/* Video container */}
        <div className="relative w-60 h-96 mb-6">
          <div className="w-full h-full rounded-[25px] overflow-hidden bg-black">
            {recordedVideoUrl ? (
              <>
                <video
                  ref={videoRef}
                  src={recordedVideoUrl}
                  className="w-full h-full object-cover"
                  onClick={handlePlayPause}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  preload="metadata"
                  playsInline
                  disablePictureInPicture
                />

                {/* Play button overlay */}
                {!isPlaying && (
                  <button
                    onClick={handlePlayPause}
                    className="absolute inset-0 flex items-center justify-center bg-black/20"
                  >
                    <div className="w-20 h-20 rounded-full bg-tanishq-primary-600/20 flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-tanishq-primary-400 ml-1"
                        viewBox="0 0 84 83"
                        fill="none"
                      >
                        <path
                          d="M30.4255 32.2356V51.5095C30.4255 52.9793 31.9692 53.8723 33.1579 53.0723L47.6005 43.4353C48.7005 42.7097 48.7005 41.0354 47.6005 40.2912L33.1579 30.6728C31.9692 29.8729 30.4255 30.7659 30.4255 32.2356Z"
                          fill="currentColor"
                        />
                      </svg>
                    </div>
                  </button>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-tanishq-primary-25">
                <p className="text-tanishq-primary-500 text-center">
                  No video recorded
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quote icon */}
        <div className="mb-4">
          <svg
            className="w-4 h-4 text-tanishq-primary-500"
            viewBox="0 0 17 14"
            fill="none"
          >
            <path
              d="M3.9 6.1501C5.01667 6.1501 5.85833 5.8751 6.425 5.3251C6.99167 4.79176 7.275 4.08343 7.275 3.2001C7.275 2.26676 6.94167 1.5001 6.275 0.900097C5.60833 0.300097 4.79167 9.72748e-05 3.825 9.72748e-05C2.70833 9.72748e-05 1.79167 0.400097 1.075 1.2001C0.358333 2.01676 0 3.26676 0 4.9501C0 6.58343 0.3 8.0001 0.9 9.2001C1.5 10.4001 2.25833 11.3584 3.175 12.0751C4.10833 12.7918 5.06667 13.2584 6.05 13.4751C6.38333 13.5418 6.64167 13.5334 6.825 13.4501C7.00833 13.3834 7.11667 13.2501 7.15 13.0501C7.18333 12.8668 7.13333 12.6918 7 12.5251C6.88333 12.3584 6.625 12.2001 6.225 12.0501C5.35833 11.7168 4.625 11.2751 4.025 10.7251C3.425 10.1751 2.96667 9.58343 2.65 8.9501C2.35 8.31676 2.2 7.71676 2.2 7.1501C2.2 6.83343 2.275 6.58343 2.425 6.4001C2.59167 6.23343 2.89167 6.1501 3.325 6.1501H3.9ZM13.25 6.1501C14.35 6.1501 15.1833 5.8751 15.75 5.3251C16.3167 4.79176 16.6 4.08343 16.6 3.2001C16.6 2.26676 16.2667 1.5001 15.6 0.900097C14.9333 0.300097 14.1167 9.72748e-05 13.15 9.72748e-05C12.05 9.72748e-05 11.1333 0.400097 10.4 1.2001C9.68333 2.01676 9.325 3.26676 9.325 4.9501C9.325 6.6001 9.625 8.01677 10.225 9.2001C10.8417 10.4001 11.6083 11.3584 12.525 12.0751C13.4583 12.7918 14.4083 13.2584 15.375 13.4751C15.7083 13.5584 15.9667 13.5584 16.15 13.4751C16.3333 13.3918 16.45 13.2501 16.5 13.0501C16.5333 12.8668 16.4833 12.6918 16.35 12.5251C16.2167 12.3584 15.9583 12.2001 15.575 12.0501C14.7083 11.7334 13.975 11.2918 13.375 10.7251C12.775 10.1751 12.3167 9.58343 12 8.9501C11.7 8.31676 11.55 7.71676 11.55 7.1501C11.55 6.83343 11.625 6.58343 11.775 6.4001C11.9417 6.23343 12.2417 6.1501 12.675 6.1501H13.25Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Message text */}
        <p className="text-base text-center text-tanishq-primary-500 font-ibm-plex-sans font-normal leading-[26px] max-w-[206px]">
          My message will be displayed here in 3-4 lines.
          <br />
          displayed here in 3-4 lines
        </p>
      </div>
    </div>
  );
}
