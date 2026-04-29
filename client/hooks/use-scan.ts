import { useVideo } from "@/contexts/VideoContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { extractGreetingId, isValidGreetingId } from "@/lib/validation";
import { fetchGreetingData } from "@/lib/api";

/**
 * Fetch metadata for a scanned QR code.
 * The query is disabled unless qrData is provided.
 */
export function useScanMetadata(qrData?: string | null) {
  return useQuery({
    queryKey: ["qr", qrData],
    queryFn: async () => {
      const res = await axios.get(
        `/api/qr?data=${encodeURIComponent(qrData ?? "")}`,
      );
      return res.data;
    },
    enabled: !!qrData,
  });
}

/**
 * Returns a handler to be called when a QR is scanned (or user chooses manual flow).
 * The handler will prefetch the QR metadata (if any) and navigate to /recording with state.
 */
export function useHandleScan() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { setQrId, setRecordedVideoUrl } = useVideo();
  const prefetch = async (qrData: string) => {
    return await qc.fetchQuery({
      queryKey: ["qr", qrData],
      queryFn: () => fetchGreetingData(qrData),
    });
  };

  return async function handleStartCreating(qrData?: string | null) {
    console.log("Scanned QR Data:", qrData);
    if (qrData) {
      try {
        // Extract QR ID from the scanned URL using validation utility
        // Expected format: https://celebrations.tanishq.co.in/qr?id=GREETING_1769840132546
        const qrId = extractGreetingId(qrData);
        
        console.log("Extracted qrId:", qrId);
        console.log("Is valid:", isValidGreetingId(qrId));
        
        // If we couldn't extract a valid greeting ID, treat as manual flow
        if (!qrId || !isValidGreetingId(qrId)) {
          console.log("No valid greeting ID found, using manual flow");
          navigate("/create-video");
          return;
        }
        
        const res = await prefetch(qrId);
        setQrId(qrId);
        if (!res.hasVideo) {
          // Navigate to greeting page with QR data in URL params for auto-start flow
          navigate(`/create-video?qrId=${encodeURIComponent(qrId)}&autoStart=true`);
        } else {
          setRecordedVideoUrl(res.videoUrl ?? null);
          navigate("/video-message", {
            state: { name: res.name, message: res.message, greetingId: qrId },
          });
        }
      } catch (e) {
        console.error("prefetch error", e);
        // On error, fall back to manual flow
        navigate("/create-video");
      }
    } else {
      // manual flow - go directly to greeting page without auto-start
      navigate("/create-video");
    }
  };
}
