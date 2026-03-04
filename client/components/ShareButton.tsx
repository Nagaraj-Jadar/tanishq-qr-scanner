import { useState } from "react";
import { Share2 } from "lucide-react";
import { fetchShareData, ShareData } from "@/lib/api";
import ShareModal from "@/components/ShareModal";

interface ShareButtonProps {
  greetingId: string;
  className?: string;
}

export default function ShareButton({ greetingId, className = "" }: ShareButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleShare = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchShareData(greetingId);
      setShareData(data);
      setShowModal(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load share options";
      setError(errorMessage);
      // Show error in toast or alert
      alert(errorMessage + ". Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleShare}
        disabled={loading || !greetingId}
        className={`flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-tanishq-primary-400 to-tanishq-primary-500 rounded-full text-white font-fraunces text-base font-normal leading-[128%] tracking-[-0.32px] backdrop-blur-[12px] hover:from-tanishq-primary-500 hover:to-tanishq-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg ${className}`}
        aria-label="Share greeting"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Loading...</span>
          </>
        ) : (
          <>
            <Share2 className="w-5 h-5" />
            <span>Share</span>
          </>
        )}
      </button>

      {showModal && shareData && (
        <ShareModal
          shareData={shareData}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
