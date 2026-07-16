const heroBorderFadeStyle = {
  backgroundImage:
    "linear-gradient(to bottom, rgba(229, 231, 235, 0) 0px, rgba(229, 231, 235, 0.85) 200px, rgba(229, 231, 235, 1) 400px)",
};

function SectionWrapper({
  children,
  className = "",
  fadeTopBorders = false,
}: {
  children: React.ReactNode;
  className?: string;
  background?: "white" | "gray";
  fadeTopBorders?: boolean;
}) {
  return (
    <section className={`relative ${fadeTopBorders ? "" : "border-x border-gray-200"} ${className}`}>
      {fadeTopBorders ? (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-px" style={heroBorderFadeStyle} />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-px" style={heroBorderFadeStyle} />
        </>
      ) : null}
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">{children}</div>
    </section>
  );
}

export { SectionWrapper };