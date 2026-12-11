import type { AmazonProductRecommendation } from "@/lib/amazon";
import AmazonButton from "./AmazonButton";

export default function AmazonProductCard({
  product,
  compact = false,
}: {
  product: AmazonProductRecommendation;
  compact?: boolean;
}) {
  return (
    <aside
      data-reveal
      className={`card spot relative overflow-hidden rounded-2xl border border-[#e2ddd2] bg-white shadow-sm ${
        compact ? "p-5" : "p-6 sm:p-7"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
          {product.badge}
        </span>
        {product.priceRange ? (
          <span className="font-mono text-xs font-semibold text-[#475569]">
            Typical Range: {product.priceRange}
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#0b1820] sm:text-xl">
        {product.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#475569]">{product.subtitle}</p>

      <ul className="mt-4 space-y-1.5 text-sm text-[#1e293b]">
        {product.features.map((feat) => (
          <li key={feat} className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800">
              ✓
            </span>
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ede9df] pt-4">
        <AmazonButton
          queryUS={product.queryUS}
          queryES={product.queryES}
          asinUS={product.asinUS}
          asinES={product.asinES}
          label={product.ctaLabel}
        />
        <span className="text-[11px] text-[#64748b]">
          Amazon Associate link · Auto-routed US/EU
        </span>
      </div>
    </aside>
  );
}
