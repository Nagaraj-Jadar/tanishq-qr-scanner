import { createContext, useContext, useState, ReactNode } from "react";

interface VideoContextType {
  recordedVideoBlob: Blob | null;
  setRecordedVideoBlob: (blob: Blob | null) => void;
  recordedVideoUrl: string | null;
  setRecordedVideoUrl: (url: string | null) => void;
  qrId: string | null;
  setQrId: (id: string | null) => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export function VideoProvider({ children }: { children: ReactNode }) {
  const [recordedVideoBlob, setRecordedVideoBlob] = useState<Blob | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  
  // Initialize qrId from localStorage if available (mobile browser recovery)
  const [qrId, setQrIdState] = useState<string | null>(() => {
    try {
      return localStorage.getItem('greeting_qrId');
    } catch {
      return null;
    }
  });

  // Enhanced setQrId with localStorage persistence
  const setQrId = (id: string | null) => {
    setQrIdState(id);
    try {
      if (id) {
        localStorage.setItem('greeting_qrId', id);
        sessionStorage.setItem('greeting_qrId', id);
      } else {
        localStorage.removeItem('greeting_qrId');
        sessionStorage.removeItem('greeting_qrId');
      }
    } catch (error) {
      console.error('Failed to persist qrId:', error);
    }
  };

  return (
    <VideoContext.Provider
      value={{
        recordedVideoBlob,
        setRecordedVideoBlob,
        recordedVideoUrl,
        setRecordedVideoUrl,
        qrId,
        setQrId,
      }}
    >
      {children}
    </VideoContext.Provider>
  );
}

export function useVideo() {
  const context = useContext(VideoContext);
  if (context === undefined) {
    throw new Error("useVideo must be used within a VideoProvider");
  }
  return context;
}
