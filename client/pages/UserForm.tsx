import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVideo } from "@/contexts/VideoContext";
import StatusBar from "@/components/StatusBar";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";

interface FormData {
  name: string;
  phone: string;
  message: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  message?: string;
}

export default function UserForm() {
  const navigate = useNavigate();
  const { recordedVideoUrl, recordedVideoBlob } = useVideo();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if no video recorded
  useEffect(() => {
    if (!recordedVideoUrl && !recordedVideoBlob) {
      navigate("/recording");
    }
  }, [recordedVideoUrl, recordedVideoBlob, navigate]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    // Phone validation
    const phoneRegex = /^[+]?[1-9][\d\s\-\(\)]{8,15}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(formData.phone.trim())) {
      newErrors.phone = "Please enter a valid phone number";
    }

    // Message validation
    if (!formData.message.trim()) {
      newErrors.message = "Custom message is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log("Form submitted:", formData);
      console.log("Video blob:", recordedVideoBlob);

      // Navigate to success or next page
      navigate("/video-message");
    } catch (error) {
      console.error("Submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/recording");
  };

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

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center px-6 pt-4">
        {/* Logo */}
        <div className="mb-4">
          <TanishqLogo className="w-11 h-7 text-tanishq-primary-400" />
        </div>

        {/* Form container */}
        <div className="w-full max-w-[338px] space-y-4">
          {/* Heading */}
          <h1 className="text-lg text-center text-tanishq-primary-500 font-fraunces font-normal leading-[127%] tracking-[-0.18px] max-w-[319px] mx-auto mb-6">
            Let them know it's from you—complete the form.
          </h1>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name input */}
            <div className="space-y-1">
              <div
                className={`flex items-center gap-3 px-5 py-3 border rounded-full ${
                  errors.name ? "border-red-500" : "border-tanishq-primary-400"
                }`}
              >
                <svg
                  className="w-3 h-4 text-tanishq-neutral-600 flex-shrink-0"
                  viewBox="0 0 12 16"
                  fill="none"
                >
                  <path
                    d="M11.5 15C11.5 12.9382 9.03756 11.2667 6 11.2667C2.96243 11.2667 0.5 12.9382 0.5 15M6 8.46667C3.97495 8.46667 2.33333 6.79516 2.33333 4.73333C2.33333 2.67147 3.97495 1 6 1C8.02501 1 9.66667 2.67147 9.66667 4.73333C9.66667 6.79516 8.02501 8.46667 6 8.46667Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Type your name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className={`flex-1 bg-transparent font-ibm-plex-sans text-sm font-normal leading-[127%] tracking-[-0.14px] outline-none placeholder:text-tanishq-neutral-500 ${
                    errors.name ? "text-red-600" : "text-tanishq-neutral-500"
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-red-500 text-xs px-5">{errors.name}</p>
              )}
            </div>

            {/* Phone input */}
            <div className="space-y-1">
              <div
                className={`flex items-center gap-3 px-5 py-3 border rounded-full ${
                  errors.phone ? "border-red-500" : "border-tanishq-primary-400"
                }`}
              >
                <svg
                  className="w-4 h-4 text-tanishq-neutral-600 flex-shrink-0"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M2.60431 1.78373L1.63481 2.02614C1.70508 3.8421 2.07912 5.50996 2.70987 6.99239L4.36164 5.01363C4.63686 4.65952 4.65998 4.61475 4.67134 4.58352C4.69065 4.53037 4.6986 4.47378 4.69479 4.41738C4.69251 4.38388 4.68245 4.33378 4.51118 3.9054L3.93454 2.46384C3.81803 2.17267 3.74711 1.99686 3.68399 1.86854C3.65478 1.80911 3.63401 1.77429 3.61997 1.75358C3.60748 1.73517 3.60131 1.72932 3.60058 1.72861C3.54387 1.67477 3.47279 1.63841 3.39596 1.62399C3.39498 1.62379 3.38655 1.62218 3.36431 1.62285C3.33932 1.62361 3.29892 1.62718 3.2336 1.63827C3.09267 1.66223 2.90857 1.70767 2.60431 1.78373ZM3.51393 8.56138L5.61641 6.04268C5.62242 6.03552 5.62826 6.02825 5.63402 6.02087C5.65 6.00031 5.66607 5.97977 5.68205 5.95922C5.88335 5.70145 6.08579 5.44227 6.19646 5.13777C6.29301 4.87207 6.33293 4.5891 6.31378 4.30705C6.29171 3.9838 6.16895 3.67873 6.04692 3.3753C6.03719 3.35111 6.02745 3.32693 6.01779 3.30274L5.43118 1.83628C5.32789 1.578 5.23402 1.34332 5.14006 1.1523C5.03864 0.946047 4.91183 0.73607 4.71807 0.552056C4.43474 0.282866 4.07961 0.101286 3.69543 0.0291567C3.43279 -0.020149 3.18833 -3.28245e-06 2.96172 0.0385034C2.7519 0.0741703 2.50662 0.135492 2.23676 0.202972C2.22816 0.205138 2.21948 0.207305 2.2108 0.209479L0.614525 0.60859C0.253306 0.698894 0 1.02342 0 1.39571C0 4.17805 0.638785 6.70777 1.80918 8.85273C1.8138 8.8615 1.81859 8.87026 1.82354 8.87894C2.43887 10.0008 3.20001 11.017 4.09146 11.9084C5.10022 12.9172 6.26867 13.7591 7.56928 14.4117C7.57886 14.4167 7.58843 14.4215 7.59817 14.4261C9.64367 15.4466 12.0146 16 14.6045 16C14.9769 16 15.3014 15.7465 15.3917 15.3853L15.7905 13.789L15.797 13.7631C15.8645 13.4932 15.9258 13.248 15.9615 13.0381C16 12.8115 16.0201 12.567 15.9708 12.3044C15.8987 11.9202 15.7171 11.5652 15.4479 11.2818C15.2639 11.088 15.0539 10.9612 14.8477 10.8598C14.6567 10.7658 14.422 10.6719 14.1637 10.5687L12.8523 10.0441C12.8246 10.033 12.7968 10.0218 12.769 10.0106C12.424 9.87179 12.0776 9.73232 11.7143 9.72112C11.3977 9.71147 11.0832 9.77597 10.796 9.90968C10.4664 10.063 10.203 10.3276 9.94058 10.5912C9.9202 10.6117 9.89983 10.6321 9.87944 10.6525L7.80133 12.6979C6.84912 12.1638 5.99086 11.5129 5.23897 10.761C4.58371 10.1059 4.00529 9.36989 3.51393 8.56138ZM9.36491 13.4357C10.7564 13.9784 12.3024 14.3005 13.9739 14.3652L14.2162 13.3956C14.2923 13.0913 14.3377 12.9071 14.3617 12.7662C14.3728 12.7009 14.3764 12.6605 14.3771 12.6355C14.3778 12.6133 14.3762 12.6049 14.376 12.6039C14.3616 12.5271 14.3252 12.456 14.2714 12.3993C14.2709 12.3988 14.2652 12.3926 14.2464 12.3798C14.2257 12.3658 14.1909 12.345 14.1314 12.3158C14.0031 12.2527 13.8273 12.1818 13.5361 12.0653L12.2497 11.5507C11.76 11.3549 11.7016 11.3442 11.6644 11.3431C11.6011 11.3411 11.5382 11.354 11.4808 11.3808C11.447 11.3965 11.3975 11.4293 11.0246 11.8022L11.0201 11.8068L9.36491 13.4357Z"
                    fill="currentColor"
                  />
                </svg>
                <input
                  type="tel"
                  placeholder="Type your phone number here"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className={`flex-1 bg-transparent font-ibm-plex-sans text-sm font-normal leading-[127%] tracking-[-0.14px] outline-none placeholder:text-tanishq-neutral-500 ${
                    errors.phone ? "text-red-600" : "text-tanishq-neutral-500"
                  }`}
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-xs px-5">{errors.phone}</p>
              )}
            </div>

            {/* Message textarea */}
            <div className="space-y-1">
              <div
                className={`flex items-start gap-3 p-5 border rounded-md ${
                  errors.message
                    ? "border-red-500"
                    : "border-tanishq-primary-500"
                }`}
              >
                <svg
                  className="w-6 h-4 text-tanishq-neutral-600 mt-1 flex-shrink-0"
                  viewBox="0 0 37 25"
                  fill="none"
                >
                  <path
                    d="M37.2469 16.0136L28.7129 24.5476C27.8631 25.3974 25.3404 25.791 24.7768 25.2274C24.2133 24.6639 24.5979 22.1412 25.4477 21.2914L33.9907 12.7485C34.2014 12.5186 34.4564 12.3339 34.7405 12.2053C35.0246 12.0768 35.3318 12.0071 35.6435 12.0005C35.9552 11.994 36.265 12.0506 36.5542 12.1671C36.8435 12.2836 37.1061 12.4575 37.3262 12.6782C37.5464 12.899 37.7196 13.1621 37.8352 13.4516C37.9509 13.7412 38.0068 14.0511 37.9994 14.3629C37.992 14.6746 37.9214 14.9816 37.7921 15.2653C37.6628 15.549 37.4773 15.8036 37.2469 16.0136Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M28.051 13.8667H23.5782C22.6292 13.8667 21.7191 14.2437 21.0481 14.9147C20.377 15.5858 20 16.4959 20 17.4449V26.3904C20 27.3395 20.377 28.2496 21.0481 28.9206C21.7191 29.5917 22.6292 29.9686 23.5782 29.9686H33.4183C35.3952 29.9686 36.1019 28.3584 36.1019 26.3904V21.9177"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <textarea
                  placeholder="Type my custom message here"
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  rows={3}
                  className={`flex-1 bg-transparent font-ibm-plex-sans text-sm font-normal leading-[127%] tracking-[-0.14px] outline-none placeholder:text-tanishq-neutral-500 resize-none ${
                    errors.message ? "text-red-600" : "text-tanishq-neutral-500"
                  }`}
                />
              </div>
              {errors.message && (
                <p className="text-red-500 text-xs px-5">{errors.message}</p>
              )}
            </div>
          </form>
        </div>

        {/* Recorded Video Display */}
        <div className="relative w-[335px] h-[272px] mt-6 rounded-[25px] overflow-hidden bg-black">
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
                      viewBox="0 0 78 77"
                      fill="none"
                    >
                      <path
                        d="M30 28.863V48.137C30 49.6067 31.5436 50.4997 32.7324 49.6997L47.175 40.0628C48.275 39.3372 48.275 37.6628 47.175 36.9186L32.7324 27.3003C31.5436 26.5003 30 27.3933 30 28.863Z"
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

        {/* Action buttons */}
        <div className="flex gap-4 mt-6 w-full max-w-[326px] mb-8">
          {/* Cancel button */}
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center justify-center gap-2 px-4 py-3 border border-tanishq-primary-400 bg-tanishq-primary-25 rounded-[80px] text-tanishq-primary-900 font-fraunces text-lg sm:text-xl font-normal leading-[128%] tracking-[-0.4px] hover:bg-tanishq-primary-25/80 transition-colors flex-1"
          >
            Cancel
            <div className="w-8 h-8 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4" viewBox="0 0 42 42" fill="none">
                <path
                  d="M13.8874 14.3874C13.3709 14.904 13.3709 15.7414 13.8874 16.258L18.6294 21L13.8874 25.7421C13.3709 26.2586 13.3709 27.0961 13.8874 27.6126C14.4039 28.1291 15.2414 28.1291 15.758 27.6126L20.5 22.8705L25.2421 27.6126C25.7586 28.1291 26.5961 28.1291 27.1126 27.6126C27.6291 27.0961 27.6291 26.2586 27.1126 25.7421L22.3705 21L27.1126 16.258C27.6291 15.7415 27.6291 14.904 27.1126 14.3874C26.596 13.8709 25.7586 13.8709 25.2421 14.3874L20.5 19.1294L15.758 14.3874C15.2414 13.8709 14.4039 13.8709 13.8874 14.3874Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </button>

          {/* Submit button */}
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-r from-tanishq-primary-400 to-tanishq-primary-500 rounded-[80px] text-white font-fraunces text-lg font-normal leading-[128%] tracking-[-0.36px] backdrop-blur-[12px] hover:from-tanishq-primary-500 hover:to-tanishq-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-1"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
            <div className="w-8 h-8 rounded-full bg-tanishq-primary-400 flex items-center justify-center shadow-inner">
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M7.5 5L12.5 10L7.5 15"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
