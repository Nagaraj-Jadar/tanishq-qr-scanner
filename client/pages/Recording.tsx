import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVideo } from "@/contexts/VideoContext";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";

export default function Recording() {
  const navigate = useNavigate();
  const { setRecordedVideoBlob, setRecordedVideoUrl, qrId } = useVideo();
  const [isRecording, setIsRecording] = useState(false);
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize camera on component mount
  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup on unmount
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isFrontCamera]);

  const startCamera = async () => {
    try {
      setCameraError(null);

      // Stop existing stream
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      const constraints = {
        video: {
          facingMode: isFrontCamera ? "user" : "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setCameraError("Unable to access camera. Please check permissions.");
    }
  };

  const handleFlipCamera = () => {
    setIsFrontCamera(!isFrontCamera);
  };

  const handleToggleRecording = async () => {
    if (!stream) return;

    if (!isRecording) {
      // Start recording
      try {
        const recorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        recorder.onstop = () => {
          setRecordedChunks(chunks);
          // Create blob and save to context
          const videoBlob = new Blob(chunks, { type: "video/webm" });
          const videoUrl = URL.createObjectURL(videoBlob);
          setRecordedVideoBlob(videoBlob);
          setRecordedVideoUrl(videoUrl);
        };

        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
      } catch (error) {
        console.error("Error starting recording:", error);
      }
    } else {
      // Pause recording
      if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.pause();
        setIsRecording(false);
      } else if (mediaRecorder && mediaRecorder.state === "paused") {
        mediaRecorder.resume();
        setIsRecording(true);
      }
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);

      // Navigate to next step after recording is complete
      // Pass qrId via URL to prevent loss on mobile (only if valid)
      setTimeout(() => {
        // Validate qrId before passing - must not contain URLs or paths
        const isValidQrId = qrId && 
                           !qrId.includes('http://') && 
                           !qrId.includes('https://') && 
                           !qrId.includes('/') &&
                           qrId !== 'null' &&
                           qrId !== 'undefined';
        
        if (isValidQrId) {
          console.log('Navigating with valid qrId:', qrId);
          navigate(`/form?qrId=${encodeURIComponent(qrId)}`);
        } else {
          console.warn('Invalid qrId detected, navigating without it:', qrId);
          navigate('/form');
        }
      }, 1000);
    }
  };

  return (
    <div className="relative min-h-screen bg-white text-tanishq-primary-600 overflow-hidden max-w-md mx-auto">
      {/* Background gradients */}
      <BackgroundGradients />

      {/* Logo */}
      <div className="relative z-10 flex justify-center pt-4 mb-4">
        <TanishqLogo className="w-20 h-15 text-tanishq-primary-400" />
      </div>

      {/* Heading */}
      <h1 className="relative z-10 text-lg sm:text-xl text-center text-tanishq-primary-500 font-fraunces font-normal leading-[128%] tracking-[-0.36px] capitalize max-w-[280px] sm:max-w-[320px] mx-auto mb-6 px-4">
        Record a heartfelt message to your loved ones
      </h1>

      {/* Main video area */}
      <div className="relative z-10 px-5 mb-6">
        <div className="relative w-full h-[480px] rounded-[25px] overflow-hidden bg-black">
          {/* Live video stream */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            style={{ transform: isFrontCamera ? "scaleX(-1)" : "scaleX(1)" }}
          />

          {/* Camera error message */}
          {cameraError && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="text-white text-center p-4">
                <p className="mb-2">{cameraError}</p>
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-tanishq-primary-400 text-white rounded-lg"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* Recording indicator */}
          {isRecording && (
            <div className="absolute top-6 left-6 flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-white text-sm font-medium">REC</span>
            </div>
          )}

          {/* Camera switch button */}
          <div className="absolute bottom-6 right-6">
            <button
              onClick={handleFlipCamera}
              className="w-12 h-12 rounded-full bg-tanishq-primary-400/20 flex items-center justify-center hover:bg-tanishq-primary-400/30 transition-colors"
              disabled={!stream}
            >
              <svg
                className="w-7 h-7 text-tanishq-primary-400"
                viewBox="0 0 30 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_1_543)">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M26.25 13.8C28.6631 15.1669 29.9962 16.9257 30 18.75C30 21.105 28.0519 22.9782 25.3425 24.2438C23.0662 25.305 20.1225 25.9688 16.875 26.1619V24.2869C19.8787 24.0919 22.575 23.4657 24.5475 22.5432C26.925 21.4332 28.125 20.0194 28.125 18.75C28.1185 17.7345 27.4706 16.7386 26.25 15.8682V13.8ZM3.75 13.8019V15.8644C2.52715 16.7365 1.87915 17.7345 1.875 18.7519C1.875 20.0194 3.075 21.4332 5.4525 22.5432C6.55688 23.0588 7.8975 23.4788 9.375 23.7938V25.725C7.61813 25.3819 6.02063 24.8794 4.6575 24.2438C1.95 22.9782 0 21.105 0 18.75C0.00562477 16.9275 1.33875 15.1688 3.75 13.8019Z"
                    fill="currentColor"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M16.875 20.625V30L10.3125 25.3125L16.875 20.625Z"
                    fill="currentColor"
                  />
                  <path
                    d="M20.625 0V1.92188C22.0312 1.95562 23.2687 2.05312 24.2587 2.59687C24.9881 3.01369 25.5447 3.67729 25.8281 4.46812C26.1375 5.28937 26.25 6.26813 26.25 7.5V15C26.25 16.2337 26.1375 17.2106 25.8281 18.0319C25.5206 18.855 24.9637 19.5131 24.2587 19.9031C22.8469 20.6831 21.12 20.5969 18.7613 20.625H11.2388C8.88 20.5969 7.15313 20.6812 5.74125 19.9031C5.01115 19.4867 4.4539 18.823 4.17 18.0319C3.8625 17.2106 3.75 16.2319 3.75 15V7.5C3.75 6.26625 3.8625 5.28937 4.17188 4.46812C4.45531 3.67729 5.01186 3.01369 5.74125 2.59687C7.15313 1.81687 8.88 1.90313 11.2388 1.875H16.875V0H20.625Z"
                    fill="currentColor"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_1_543">
                    <rect
                      width="30"
                      height="30"
                      fill="white"
                      transform="matrix(-1 0 0 1 30 0)"
                    />
                  </clipPath>
                </defs>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="relative z-10 flex items-center justify-center gap-8 px-6 mb-8">
        {/* Start/Pause Recording button */}
        <button
          onClick={handleToggleRecording}
          disabled={!stream}
          className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-tanishq-primary-600 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md hover:scale-105 active:scale-95 transition-all duration-200"
        >
          {!mediaRecorder || mediaRecorder.state === "inactive" ? (
            // Record icon
            <div className="w-4 h-4 sm:w-5 sm:h-5 bg-red-500 rounded-full"></div>
          ) : isRecording ? (
            // Pause icon
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-tanishq-primary-600"
              viewBox="0 0 24 24"
              fill="none"
            >
              <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/>
              <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>
            </svg>
          ) : (
            // Resume/Play icon
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-tanishq-primary-600 ml-0.5"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M8 5.14v13.72a1 1 0 001.5.86l11.32-6.86a1 1 0 000-1.72L9.5 4.28A1 1 0 008 5.14z"
                fill="currentColor"
              />
            </svg>
          )}
        </button>

        {/* Stop Recording button */}
        <button
          onClick={handleStopRecording}
          disabled={!mediaRecorder || mediaRecorder.state === "inactive"}
          className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-tanishq-primary-600 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md hover:scale-105 active:scale-95 transition-all duration-200"
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5 text-tanishq-primary-600"
            viewBox="0 0 24 24"
            fill="none"
          >
            <rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
