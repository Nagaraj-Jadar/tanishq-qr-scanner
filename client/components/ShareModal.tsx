import { useState, useEffect } from "react";
import { X, MessageCircle, Facebook, Twitter, Linkedin, Mail, MessageSquare, Copy, Check } from "lucide-react";
import { ShareData } from "@/lib/api";

interface ShareModalProps {
  shareData: ShareData;
  onClose: () => void;
}

export default function ShareModal({ shareData, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  // Close modal on ESC key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareData.copyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = shareData.copyUrl;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        alert("Failed to copy link. Please copy manually: " + shareData.copyUrl);
      }
      document.body.removeChild(textArea);
    }
  };

  const platforms = [
    {
      name: "WhatsApp",
      url: shareData.whatsappUrl,
      color: "bg-[#25D366] hover:bg-[#20BD5C]",
      icon: <MessageCircle className="w-5 h-5" />,
    },
    {
      name: "Facebook",
      url: shareData.facebookUrl,
      color: "bg-[#1877F2] hover:bg-[#0C63D4]",
      icon: <Facebook className="w-5 h-5" />,
    },
    {
      name: "Twitter",
      url: shareData.twitterUrl,
      color: "bg-[#1DA1F2] hover:bg-[#0C90E0]",
      icon: <Twitter className="w-5 h-5" />,
    },
    {
      name: "LinkedIn",
      url: shareData.linkedinUrl,
      color: "bg-[#0A66C2] hover:bg-[#004B99]",
      icon: <Linkedin className="w-5 h-5" />,
    },
    {
      name: "Email",
      url: shareData.emailUrl,
      color: "bg-[#EA4335] hover:bg-[#D33426]",
      icon: <Mail className="w-5 h-5" />,
    },
    {
      name: "SMS",
      url: shareData.smsUrl,
      color: "bg-[#0F9D58] hover:bg-[#0D8A4D]",
      icon: <MessageSquare className="w-5 h-5" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h3 className="text-xl font-fraunces font-semibold text-tanishq-primary-500">
            Share Your Greeting
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Share text */}
          <p className="text-center text-sm text-gray-600 font-ibm-plex-sans">
            {shareData.shareText}
          </p>

          {/* Platform buttons grid */}
          <div className="grid grid-cols-2 gap-3">
            {platforms.map((platform) => (
              <a
                key={platform.name}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${platform.color} text-white rounded-xl px-4 py-3 flex items-center justify-center gap-2 font-medium text-sm transition-all transform hover:scale-105 active:scale-95 shadow-md min-h-[48px]`}
              >
                {platform.icon}
                <span>{platform.name}</span>
              </a>
            ))}
          </div>

          {/* Copy link button */}
          <button
            onClick={handleCopy}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl px-4 py-3 flex items-center justify-center gap-2 font-medium text-sm transition-all min-h-[48px] border border-gray-300"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5 text-green-600" />
                <span className="text-green-600">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          {/* Divider and additional info */}
          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs text-center text-gray-500 font-ibm-plex-sans">
              Share this special Tanishq greeting with your loved ones
            </p>
          </div>
        </div>

        {/* Footer with close button */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 rounded-b-2xl border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
