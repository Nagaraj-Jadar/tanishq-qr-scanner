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

/**
 * Submit form data along with an optional video blob to the server.
 * Uses multipart/form-data so file uploads are supported.
 */
import axios from "axios";
import { isValidGreetingId } from "./validation";
import { DEBUG_MODE, mockVideoUpload } from "./debug";

export async function submitVideoMessage(
  payload: VideoMessagePayload,
  videoBlob: Blob | null,
): Promise<VideoMessageResponse> {
  // Validate video blob exists
  if (!videoBlob) {
    throw new Error("No video recorded. Please record a video first.");
  }

  // Validate qrId format using validation utility
  if (!payload.qrId || !isValidGreetingId(payload.qrId)) {
    throw new Error(
      `Invalid greeting ID format: ${payload.qrId}. Expected format: GREETING_XXXXX. ` +
      `Please scan a valid QR code with a greeting ID.`
    );
  }

  // DEBUG MODE: Mock upload for local testing
  if (DEBUG_MODE) {
    console.warn('🧪 DEBUG MODE: Mocking video upload (not sending to server)');
    const mockResponse = mockVideoUpload(payload.qrId, payload.name, payload.message);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return mockResponse;
  }

  // Create FormData (required for file upload)
  const form = new FormData();
  form.append("name", payload.name);
  form.append("message", payload.message);
  form.append("video", videoBlob, "message.mp4");

  // Log for debugging
  console.log("Submitting to:", `https://celebrations.tanishq.co.in/greetings/${payload.qrId}/upload`);
  console.log("Form data:", { name: payload.name, message: payload.message, videoSize: videoBlob.size, qrId: payload.qrId });

  try {
    // Let the browser set the Content-Type (including boundary) for FormData.
    const res = await axios.post<VideoMessageResponse>(
      `https://celebrations.tanishq.co.in/greetings/${payload.qrId}/upload`,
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

/**
 * Fetch greeting display data, including the backend-issued signed video URL.
 */
export async function fetchGreetingData(greetingId: string): Promise<GreetingData> {
  if (!greetingId) {
    throw new Error("Greeting ID is required");
  }

  const res = await axios.get<GreetingData>(
    `https://celebrations.tanishq.co.in/greetings/${encodeURIComponent(greetingId)}/data`,
  );

  return res.data;
}

/**
 * Fetch share data for a greeting by its unique ID.
 * Returns share URLs for various social media platforms.
 */
export async function fetchShareData(greetingId: string): Promise<ShareData> {
  if (!greetingId) {
    throw new Error("Greeting ID is required");
  }

  // Validate greeting ID format
  if (!isValidGreetingId(greetingId)) {
    throw new Error(`Invalid greeting ID format: ${greetingId}. Cannot fetch share data.`);
  }

  // DEBUG MODE: Mock share data for local testing
  if (DEBUG_MODE) {
    console.warn('🧪 DEBUG MODE: Mocking share data (not fetching from server)');
    return {
      shareText: `Check out my heartfelt Tanishq greeting!`,
      viewUrl: `https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      whatsappUrl: `https://wa.me/?text=Check%20out%20my%20greeting%20https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      facebookUrl: `https://www.facebook.com/sharer/sharer.php?u=https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      twitterUrl: `https://twitter.com/intent/tweet?url=https://celebrations.tanishq.co.in/greetings/${greetingId}/view&text=Check%20out%20my%20Tanishq%20greeting`,
      linkedinUrl: `https://www.linkedin.com/sharing/share-offsite/?url=https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      emailUrl: `mailto:?subject=Tanishq%20Greeting&body=Check%20out%20my%20greeting%20https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      smsUrl: `sms:?body=Check%20out%20my%20greeting%20https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      copyUrl: `https://celebrations.tanishq.co.in/greetings/${greetingId}/view`,
      metadata: {
        uniqueId: greetingId,
        hasVideo: true,
        greetingName: 'Test Greeting',
        timestamp: Date.now(),
      }
    };
  }

  try {
    const res = await axios.get<ShareData>(
      `https://celebrations.tanishq.co.in/greetings/${greetingId}/share`
    );
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const body = err.response?.data;
      
      if (status === 404) {
        throw new Error("Greeting not found. Please try again.");
      } else if (status === 503) {
        throw new Error("Share feature is temporarily unavailable.");
      } else if (status === 400) {
        throw new Error("Invalid greeting ID.");
      } else {
        throw new Error(
          `Failed to load share options: ${status || "network error"}`
        );
      }
    }
    throw err;
  }
}
