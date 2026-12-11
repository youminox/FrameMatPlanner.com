export default function SplitHeading({
  text,
  accent,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  accent?: { text: string; className?: string };
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag className={`split font-display font-extrabold tracking-tight ${className}`}>
      <span>{text}</span>
      {accent ? (
        <>
          {" "}
          <span className={accent.className || "text-[#b45309]"}>{accent.text}</span>
        </>
      ) : null}
    </Tag>
  );
}
