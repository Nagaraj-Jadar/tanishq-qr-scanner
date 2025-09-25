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
  const [qrId, setQrId] = useState<string | null>(null);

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
