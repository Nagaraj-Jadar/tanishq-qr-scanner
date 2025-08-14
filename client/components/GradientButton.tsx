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
  icon 
}: GradientButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center justify-center gap-3 sm:gap-5
        px-6 sm:px-8 py-3
        bg-gradient-to-r from-tanishq-primary-400 to-tanishq-primary-500
        rounded-[80px]
        text-white text-lg sm:text-xl font-normal leading-[128%] tracking-[-0.4px]
        backdrop-blur-[12px]
        transition-all duration-200
        hover:shadow-lg hover:scale-[1.02]
        active:scale-[0.98]
        ${className}
      `}
    >
      <span className="font-fraunces">{children}</span>
      {icon && (
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-tanishq-primary-400 shadow-inner">
          {icon}
        </div>
      )}
    </button>
  );
}
