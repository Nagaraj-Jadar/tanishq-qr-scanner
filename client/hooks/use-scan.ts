import { useVideo } from "@/contexts/VideoContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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
  const prefetch = async (qrData?: string | null) => {
    if (!qrData) return;
    return await qc.fetchQuery({
      queryKey: ["qr", qrData],
      queryFn: async () => {
        const res = await axios.get(
          `https://celebrations.tanishq.co.in/greetings/${qrData}/view`,
        );
        return res.data;
      },
    });
  };

  return async function handleStartCreating(qrData?: string | null) {
    console.log("Scanned QR Data:", qrData);
    if (qrData) {
      try {
        const res = await prefetch(qrData);
        setQrId(qrData);
        if (!res.hasVideo) {
          navigate("/recording", { state: { qrData } });
        } else {
          setRecordedVideoUrl(
            `https://drive.google.com/file/d/${res.driveFileId}/preview`,
          );
          navigate("/video-message", {
            state: { name: res.name, message: res.message },
          });
        }
      } catch (e) {
        console.error("prefetch error", e);
      }
      //   navigate("/recording", { state: { qrData } });
    } else {
      // manual flow
      //   navigate("/recording");
    }
  };
}
