export interface VideoMessagePayload {
  name: string;
  message: string;
  qrId: string;
}

export interface VideoMessageResponse {
  id?: string;
  status: string;
  message?: string;
}

/**
 * Submit form data along with an optional video blob to the server.
 * Uses multipart/form-data so file uploads are supported.
 */
import axios from "axios";

export async function submitVideoMessage(
  payload: VideoMessagePayload,
  videoBlob: Blob | null,
): Promise<VideoMessageResponse> {
  // Validate video blob exists
  if (!videoBlob) {
    throw new Error("No video recorded. Please record a video first.");
  }

  // Create FormData (required for file upload)
  const form = new FormData();
  form.append("name", payload.name);
  form.append("message", payload.message);
  form.append("video", videoBlob, "message.mp4");

  // Log for debugging
  console.log("Submitting to:", `https://celebrations.tanishq.co.in/greetings/${payload.qrId}/upload`);
  console.log("Form data:", { name: payload.name, message: payload.message, videoSize: videoBlob.size });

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
