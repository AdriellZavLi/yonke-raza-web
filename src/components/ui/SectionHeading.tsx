interface SectionHeadingProps {
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
}

export function SectionHeading({
  title,
  description,
  align = "left",
  tone = "light",
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = tone === "dark";

  return (
    <div className={isCenter ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2
        className={`font-display-tight text-3xl font-bold leading-[1.08] sm:text-4xl ${
          isDark ? "text-cream" : "text-workshop"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3 text-base leading-relaxed sm:text-lg ${
            isDark ? "text-cream/80" : "text-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
