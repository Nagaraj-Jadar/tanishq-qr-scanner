import { createContext, useContext, useState, ReactNode } from "react";
import { isValidGreetingId, cleanInvalidStoredGreetingIds } from "@/lib/validation";

interface VideoContextType {
  recordedVideoBlob: Blob | null;
  setRecordedVideoBlob: (blob: Blob | null) => void;
  recordedVideoUrl: string | null;
  setRecordedVideoUrl: (url: string | null) => void;
  qrId: string | null;
  setQrId: (id: string | null) => void;
  greetingId: string | null;
  setGreetingId: (id: string | null) => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export function VideoProvider({ children }: { children: ReactNode }) {
  const [recordedVideoBlob, setRecordedVideoBlob] = useState<Blob | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  
  // Initialize qrId from localStorage if available (mobile browser recovery)
  const [qrId, setQrIdState] = useState<string | null>(() => {
    try {
      // Clean invalid IDs from storage first
      cleanInvalidStoredGreetingIds();
      
      const stored = localStorage.getItem('greeting_qrId');
      // Validate stored value before using it
      if (stored && isValidGreetingId(stored)) {
        return stored;
      }
      return null;
    } catch {
      return null;
    }
  });

  // Initialize greetingId from localStorage if available
  const [greetingId, setGreetingIdState] = useState<string | null>(() => {
    try {
      return localStorage.getItem('greeting_uniqueId');
    } catch {
      return null;
    }
  });

  // Enhanced setQrId with localStorage persistence and validation
  const setQrId = (id: string | null) => {
    // Validate qrId using the validation utility
    if (id && !isValidGreetingId(id)) {
      console.error('Invalid qrId rejected:', id);
      return; // Don't set invalid IDs
    }
    
    setQrIdState(id);
    try {
      if (id) {
        localStorage.setItem('greeting_qrId', id);
        sessionStorage.setItem('greeting_qrId', id);
        console.log('Valid qrId stored:', id);
      } else {
        localStorage.removeItem('greeting_qrId');
        sessionStorage.removeItem('greeting_qrId');
      }
    } catch (error) {
      console.error('Failed to persist qrId:', error);
    }
  };

  // Enhanced setGreetingId with localStorage persistence
  const setGreetingId = (id: string | null) => {
    setGreetingIdState(id);
    try {
      if (id) {
        localStorage.setItem('greeting_uniqueId', id);
        sessionStorage.setItem('greeting_uniqueId', id);
      } else {
        localStorage.removeItem('greeting_uniqueId');
        sessionStorage.removeItem('greeting_uniqueId');
      }
    } catch (error) {
      console.error('Failed to persist greetingId:', error);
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
        greetingId,
        setGreetingId,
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
