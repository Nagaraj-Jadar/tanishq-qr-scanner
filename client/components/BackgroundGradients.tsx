export default function BackgroundGradients() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Top gradient */}
      <div
        className="absolute -top-40 left-1/2 transform -translate-x-1/2 w-[430px] h-[400px] rounded-full opacity-40"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 50%, #EDDADD 0%, rgba(255, 255, 255, 0.00) 100%)",
        }}
      />

      {/* Bottom left gradient */}
      <div
        className="absolute -bottom-20 -left-40 w-[266px] h-[248px] rounded-full opacity-30"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 50%, #EDDADD 0%, rgba(255, 255, 255, 0.00) 100%)",
        }}
      />

      {/* Right side gradient */}
      <div
        className="absolute top-16 -right-32 w-[311px] h-[339px] rounded-full opacity-25"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 50%, #EDDADD 0%, rgba(255, 255, 255, 0.00) 100%)",
        }}
      />
    </div>
  );
}
