"use client";

import { useEffect, useState } from "react";
import { buildAmazonUrl, detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

export default function AmazonButton({
  queryUS,
  queryES,
  asinUS,
  asinES,
  label = "Check Price on Amazon",
  className = "",
}: {
  queryUS: string;
  queryES?: string;
  asinUS?: string;
  asinES?: string;
  label?: string;
  className?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl(
    {
      asinUS,
      asinES,
      queryUS,
      queryES: queryES || queryUS,
    },
    region
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored"
      data-magnetic
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d97706] to-[#b45309] px-5 py-3 text-sm font-bold text-white shadow-md transition-transform hover:brightness-105 ${className}`}
    >
      <span>{label}</span>
      <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase">
        {region === "ES" ? "ES" : "US"}
      </span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
