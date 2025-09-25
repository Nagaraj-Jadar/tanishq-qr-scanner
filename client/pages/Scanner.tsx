import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import TanishqLogo from "@/components/TanishqLogo";
import BackgroundGradients from "@/components/BackgroundGradients";
import QrScanner from 'qr-scanner';
import { useHandleScan } from '@/hooks/use-scan';

export default function Scanner() {
    const navigate = useNavigate();
    const videoRef = useRef(null); // Create a ref for the video element

    // Function to navigate after scanning or manually (moved to hook)
    const handleStartCreating = useHandleScan();
    const [loading, setLoading] = useState(false);

    // useEffect to initialize and clean up the scanner
    useEffect(() => {
        const videoElem = videoRef.current;
        if (!videoElem) return;

        // Create a new scanner instance
        const qrScanner = new QrScanner(
            videoElem,
            (result) => {
                console.log('decoded qr code:', result);
                qrScanner.stop(); // Stop scanning after a successful scan
                setLoading(true);
                Promise.resolve(handleStartCreating(result.data))
                    .catch((e) => console.error(e))
                    .finally(() => setLoading(false));
            },
            {
                highlightScanRegion: true, // Highlights the detected QR code
                highlightCodeOutline: true,
            }
        );

        // Start the scanner
        qrScanner.start().catch(err => console.error(err));

        // Cleanup function: this will be called when the component unmounts
        return () => {
            qrScanner.destroy();
        };
    }, [navigate]); // Add navigate to the dependency array

    return (
        <div className="relative min-h-screen bg-white text-tanishq-primary-600 overflow-hidden max-w-md mx-auto">
            {/* Background gradients */}
            <BackgroundGradients />

            {/* Main content container */}
            <div className="relative z-10 flex flex-col items-center px-4 sm:px-6 pt-4 sm:pt-8">
                {/* Logo */}
                <div className="mb-6 sm:mb-8">
                    <TanishqLogo className="w-32 h-24 sm:w-36 sm:h-28 text-tanishq-primary-500" />
                </div>

                {/* Main heading */}
                <h1 className="text-xl sm:text-2xl text-center text-tanishq-primary-500 font-fraunces font-normal leading-[128%] tracking-[-0.48px] capitalize max-w-[280px] sm:max-w-[293px] mb-6 sm:mb-8">
                    Scan a QR Code to Begin
                </h1>

                {/* Video element for QR Scanner */}
                <div className="relative mb-6 sm:mb-8 w-full max-w-[338px]">
                    <div className="w-full aspect-[338/252] rounded-[20px] border-2 border-tanishq-primary-600 overflow-hidden">
                        <video
                            ref={videoRef}
                            className="w-full h-full object-cover"
                            style={{ transform: "scaleX(-1)" }} // Mirror the video feed
                        ></video>
                    </div>
                </div>


                {/* Description text */}
                <p className="text-sm sm:text-base text-center text-tanishq-primary-500 font-ibm-plex-sans font-normal leading-[148%] tracking-[-0.32px] max-w-[280px] sm:max-w-[291px] mb-8 sm:mb-12">
                    Or start creating a video wish for your loved ones manually.
                </p>


            </div>
            {loading && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40">
                    <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                        <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                </div>
            )}
        </div>
    );
}