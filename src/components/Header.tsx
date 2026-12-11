import Link from "next/link";
import { SITE_DOMAIN } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1820]/95 text-white backdrop-blur-xl">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-400/40 bg-gradient-to-br from-[#d97706] to-[#92400e] font-display text-sm font-black text-white shadow-md">
            FM
          </span>
          <div className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight text-white">
              {SITE_DOMAIN}
            </span>
            <span className="hidden text-[11px] text-amber-200/80 sm:block">
              Frame &amp; Mat Board Precision Simulator
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-200 md:flex">
          <Link href="/#simulator" className="transition-colors hover:text-amber-300">
            Simulator
          </Link>
          <Link href="/#featured-comparisons" className="transition-colors hover:text-amber-300">
            Top Reviews
          </Link>
          <Link href="/category/print-to-frame-mat-sizing/" className="transition-colors hover:text-amber-300">
            Print Sizing
          </Link>
          <Link href="/category/pre-cut-mats-archival-boards/" className="transition-colors hover:text-amber-300">
            Mat Boards
          </Link>
          <Link href="/category/mat-cutters-blades-cutting-tools/" className="transition-colors hover:text-amber-300">
            Mat Cutters
          </Link>
          <Link href="/guides/" className="transition-colors hover:text-amber-300">
            All Guides
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/#simulator"
            data-magnetic
            className="rounded-full bg-gradient-to-r from-[#d97706] to-[#b45309] px-4 py-2 font-display text-xs font-extrabold text-white shadow-md transition hover:brightness-110"
          >
            Calculate Frame
          </Link>
        </div>
      </div>
    </header>
  );
}
