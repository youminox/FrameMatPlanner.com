import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <span className="eyebrow">404 · Page Not Found</span>
      <h1 className="mt-3 font-display text-4xl font-extrabold text-[#0b1820]">
        We Could Not Find That Framing Guide
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-sm text-[#475569]">
        Use our live Frame &amp; Mat Board Simulator on the homepage or browse all 10 framing
        clusters in our complete directory.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Open Simulator
        </Link>
        <Link href="/guides/" className="btn btn-ghost">
          Browse All Guides
        </Link>
      </div>
    </div>
  );
}
