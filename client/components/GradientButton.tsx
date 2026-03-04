import { ReactNode } from "react";

interface GradientButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  icon?: ReactNode;
}

export default function GradientButton({
  children,
  onClick,
  className = "",
  icon,
}: GradientButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center justify-center gap-3 sm:gap-4
        pl-4 sm:pl-5 pr-1.5 sm:pr-2 py-1.5 sm:py-2
        bg-gradient-to-r from-tanishq-primary-400 to-tanishq-primary-500
        rounded-[80px]
        text-white text-base sm:text-lg font-normal leading-[128%] tracking-[-0.4px]
        backdrop-blur-[12px]
        transition-all duration-200
        hover:shadow-lg hover:scale-[1.02]
        active:scale-[0.98]
        ${className}
      `}
    >
      <span className="font-fraunces">{children}</span>
      {icon && (
        <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-tanishq-primary-400 shadow-inner">
          {icon}
        </div>
      )}
    </button>
  );
}
