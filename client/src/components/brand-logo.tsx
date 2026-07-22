interface BrandLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  inverted?: boolean; // for dark backgrounds
  className?: string;
}

export function BrandLogo({ size = "md", inverted = false, className = "" }: BrandLogoProps) {
  const sizes = {
    sm: { main: "text-base",      script: "text-[0.95rem]" },
    md: { main: "text-[1.35rem]", script: "text-[1.15rem]" },
    lg: { main: "text-2xl",       script: "text-xl"        },
    xl: { main: "text-3xl",       script: "text-2xl"       },
  };

  return (
    <span className={`inline-flex items-baseline select-none ${className}`}>
      <span
        className={`font-display font-medium tracking-wide ${sizes[size].main} ${inverted ? "text-white" : "text-stone-800"}`}
        style={{ letterSpacing: "0.03em" }}
      >
        Built
      </span>
      <span
        className={`font-display italic font-normal ${sizes[size].script}`}
        style={{
          color: inverted ? "hsl(195, 50%, 72%)" : "hsl(195, 35%, 38%)",
          marginLeft: "0.3em",
        }}
      >
        in by for
      </span>
    </span>
  );
}
