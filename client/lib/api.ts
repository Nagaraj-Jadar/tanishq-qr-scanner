import axios from "axios";
import { apiClient, buildApiUrl } from "@/config/api";
import { DEBUG_MODE, mockVideoUpload } from "./debug";
import { isValidGreetingId } from "./validation";

export interface VideoMessagePayload {
  name: string;
  message: string;
  qrId: string;
}

export interface VideoMessageResponse {
  id?: string;
  status: string;
  message?: string;
  videoUrl?: string;
}

export interface GreetingData {
  name?: string;
  message?: string;
  videoUrl?: string;
  hasVideo?: boolean;
}

export interface ShareData {
  shareText: string;
  viewUrl: string;
  whatsappUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  linkedinUrl: string;
  emailUrl: string;
  smsUrl: string;
  copyUrl: string;
  metadata: {
    uniqueId: string;
    hasVideo: boolean;
    greetingName: string;
    timestamp: number;
  };
}

export async function submitVideoMessage(
  payload: VideoMessagePayload,
  videoBlob: Blob | null,
): Promise<VideoMessageResponse> {
  if (!videoBlob) {
    throw new Error("No video recorded. Please record a video first.");
  }

  if (!payload.qrId || !isValidGreetingId(payload.qrId)) {
    throw new Error(
      `Invalid greeting ID format: ${payload.qrId}. Expected format: GREETING_XXXXX. ` +
        `Please scan a valid QR code with a greeting ID.`,
    );
  }

  if (DEBUG_MODE) {
    console.warn("DEBUG MODE: Mocking video upload (not sending to server)");
    const mockResponse = mockVideoUpload(
      payload.qrId,
      payload.name,
      payload.message,
    );
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return mockResponse;
  }

  const form = new FormData();
  form.append("name", payload.name);
  form.append("message", payload.message);
  form.append("video", videoBlob, "message.mp4");

  console.log("Submitting to:", buildApiUrl(`/greetings/${payload.qrId}/upload`));
  console.log("Form data:", {
    name: payload.name,
    message: payload.message,
    videoSize: videoBlob.size,
    qrId: payload.qrId,
  });

  try {
    const res = await apiClient.post<VideoMessageResponse>(
      `/greetings/${payload.qrId}/upload`,
      form,
    );
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status ?? "network";
      const body = err.response?.data ?? err.message;
      throw new Error(
        `Failed to submit message: ${status} ${JSON.stringify(body)}`,
      );
    }
    throw err;
  }
}

export async function fetchGreetingData(greetingId: string): Promise<GreetingData> {
  if (!greetingId) {
    throw new Error("Greeting ID is required");
  }

  const res = await apiClient.get<GreetingData>(
    `/greetings/${encodeURIComponent(greetingId)}/data`,
  );

  return res.data;
}

export async function fetchGreetingVideoUrl(
  greetingId: string,
): Promise<{ videoUrl?: string; error?: string }> {
  if (!greetingId) {
    throw new Error("Greeting ID is required");
  }

  const res = await apiClient.get<{ videoUrl?: string; error?: string }>(
    `/greetings/${encodeURIComponent(greetingId)}/video-url`,
  );

  return res.data;
}

export async function fetchShareData(greetingId: string): Promise<ShareData> {
  if (!greetingId) {
    throw new Error("Greeting ID is required");
  }

  if (!isValidGreetingId(greetingId)) {
    throw new Error(
      `Invalid greeting ID format: ${greetingId}. Cannot fetch share data.`,
    );
  }

  const greetingViewUrl = buildApiUrl(`/greetings/${greetingId}/view`);

  if (DEBUG_MODE) {
    console.warn("DEBUG MODE: Mocking share data (not fetching from server)");
    return {
      shareText: "Check out my heartfelt Tanishq greeting!",
      viewUrl: greetingViewUrl,
      whatsappUrl: `https://wa.me/?text=Check%20out%20my%20greeting%20${greetingViewUrl}`,
      facebookUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(greetingViewUrl)}`,
      twitterUrl: `https://twitter.com/intent/tweet?url=${encodeURIComponent(greetingViewUrl)}&text=Check%20out%20my%20Tanishq%20greeting`,
      linkedinUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(greetingViewUrl)}`,
      emailUrl: `mailto:?subject=Tanishq%20Greeting&body=Check%20out%20my%20greeting%20${encodeURIComponent(greetingViewUrl)}`,
      smsUrl: `sms:?body=Check%20out%20my%20greeting%20${encodeURIComponent(greetingViewUrl)}`,
      copyUrl: greetingViewUrl,
      metadata: {
        uniqueId: greetingId,
        hasVideo: true,
        greetingName: "Test Greeting",
        timestamp: Date.now(),
      },
    };
  }

  try {
    const res = await apiClient.get<ShareData>(`/greetings/${greetingId}/share`);
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;

      if (status === 404) {
        throw new Error("Greeting not found. Please try again.");
      }
      if (status === 503) {
        throw new Error("Share feature is temporarily unavailable.");
      }
      if (status === 400) {
        throw new Error("Invalid greeting ID.");
      }

      throw new Error(
        `Failed to load share options: ${status || "network error"}`,
      );
    }
    throw err;
  }
}
