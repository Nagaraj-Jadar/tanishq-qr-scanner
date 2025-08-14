import { useNavigate } from "react-router-dom";
import StatusBar from "@/components/StatusBar";
import TanishqLogo from "@/components/TanishqLogo";
import GradientButton from "@/components/GradientButton";
import BackgroundGradients from "@/components/BackgroundGradients";

export default function Index() {
  const navigate = useNavigate();

  const handleStartCreating = () => {
    navigate("/recording");
  };

  return (
    <div className="relative min-h-screen bg-white text-tanishq-primary-600 overflow-hidden max-w-md mx-auto">
      {/* Background gradients */}
      <BackgroundGradients />

      {/* Status bar */}
      <StatusBar />

      {/* Main content container */}
      <div className="relative z-10 flex flex-col items-center px-4 sm:px-6 pt-4 sm:pt-8">
        {/* Logo */}
        <div className="mb-6 sm:mb-8">
          <TanishqLogo className="w-32 h-24 sm:w-36 sm:h-28 text-tanishq-primary-500" />
        </div>

        {/* Main heading */}
        <h1 className="text-xl sm:text-2xl text-center text-tanishq-primary-500 font-fraunces font-normal leading-[128%] tracking-[-0.48px] capitalize max-w-[280px] sm:max-w-[293px] mb-6 sm:mb-8">
          Send A Heartfelt Video Wish To Your Loved Ones.
        </h1>

        {/* Hero image container */}
        <div className="relative mb-6 sm:mb-8 w-full max-w-[338px]">
          <div className="w-full aspect-[338/252] rounded-[20px] border-2 border-tanishq-primary-600 overflow-hidden">
            <img
              src="https://api.builder.io/api/v1/image/assets/TEMP/870e006bad4539378f17d604125fc044854d1d48?width=2172"
              alt="Couple sharing heartfelt moment"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Description text */}
        <p className="text-sm sm:text-base text-center text-tanishq-primary-500 font-ibm-plex-sans font-normal leading-[148%] tracking-[-0.32px] max-w-[280px] sm:max-w-[291px] mb-8 sm:mb-12">
          Express your love and heartfelt emotions to those who matter most.
        </p>

        {/* CTA Button */}
        <div className="w-full max-w-[292px] px-4">
          <GradientButton
            onClick={handleStartCreating}
            className="w-full"
            icon={
              <svg
                className="w-5 h-5"
                viewBox="0 0 21 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 5L13 10L8 15"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          >
            Start Creating Video
          </GradientButton>
        </div>
      </div>
    </div>
  );
}
