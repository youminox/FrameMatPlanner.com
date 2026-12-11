"use client";

import { useMemo, useState } from "react";
import AmazonButton from "./AmazonButton";

type Mode = "from-print" | "from-frame";
type Unit = "in" | "cm";

const STANDARD_FRAMES_IN: Array<{ w: number; h: number; label: string }> = [
  { w: 5, h: 7, label: '5" × 7"' },
  { w: 8, h: 10, label: '8" × 10"' },
  { w: 8.5, h: 11, label: '8.5" × 11"' },
  { w: 9, h: 12, label: '9" × 12"' },
  { w: 11, h: 14, label: '11" × 14"' },
  { w: 12, h: 16, label: '12" × 16"' },
  { w: 14, h: 18, label: '14" × 18"' },
  { w: 16, h: 20, label: '16" × 20"' },
  { w: 18, h: 24, label: '18" × 24"' },
  { w: 20, h: 24, label: '20" × 24"' },
  { w: 20, h: 30, label: '20" × 30"' },
  { w: 22, h: 28, label: '22" × 28"' },
  { w: 24, h: 36, label: '24" × 36"' },
  { w: 27, h: 40, label: '27" × 40"' },
];

const PRINT_PRESETS = [
  { label: "5×7 Photo", w: 5, h: 7 },
  { label: "8×10 Portrait", w: 8, h: 10 },
  { label: "8.5×11 Diploma", w: 8.5, h: 11 },
  { label: "11×14 Print", w: 11, h: 14 },
  { label: "13×19 Fine Art", w: 13, h: 19 },
  { label: "16×20 Print", w: 16, h: 20 },
  { label: "18×24 Poster", w: 18, h: 24 },
];

const FRAME_PRESETS = [
  { label: "11×14 Frame", w: 11, h: 14 },
  { label: "16×20 Frame", w: 16, h: 20 },
  { label: "18×24 Frame", w: 18, h: 24 },
  { label: "20×24 Frame", w: 20, h: 24 },
  { label: "24×36 Frame", w: 24, h: 36 },
  { label: "50×70 cm (IKEA)", w: 19.7, h: 27.55 },
];

const FRAME_FINISHES = [
  { id: "black", name: "Gallery Black", color: "#14191f", border: "#2a3441" },
  { id: "walnut", name: "Archival Walnut", color: "#5c3a21", border: "#3e2615" },
  { id: "oak", name: "Natural Oak", color: "#c29b6c", border: "#9e7a4e" },
  { id: "brass", name: "Brushed Brass", color: "#b58b38", border: "#8c6821" },
  { id: "white", name: "Museum White", color: "#f3f1eb", border: "#d6d1c6" },
];

const MAT_COLORS = [
  { id: "white", name: "Warm White", bg: "#f8f7f2", bevel: "#ffffff" },
  { id: "cream", name: "Museum Cream", bg: "#efe8d8", bevel: "#f7f3e8" },
  { id: "slate", name: "Gallery Black", bg: "#1c2228", bevel: "#f1efe9" },
];

function fmtVal(inches: number, unit: Unit): string {
  if (unit === "cm") {
    return `${(inches * 2.54).toFixed(1)} cm`;
  }
  const rounded = Math.round(inches * 16) / 16;
  return `${Number(rounded.toFixed(2))}"`;
}

export default function FrameMatSimulator() {
  const [mode, setMode] = useState<Mode>("from-print");
  const [unit, setUnit] = useState<Unit>("in");

  // Dimensions stored internally in inches for exact framing math
  const [printW, setPrintW] = useState<number>(11);
  const [printH, setPrintH] = useState<number>(14);
  const [borderW, setBorderW] = useState<number>(2.5);
  const [overlapPerSide, setOverlapPerSide] = useState<number>(0.25);
  const [bottomWeighted, setBottomWeighted] = useState<boolean>(false);

  // Mode B (existing frame)
  const [frameW, setFrameW] = useState<number>(16);
  const [frameH, setFrameH] = useState<number>(20);

  // Visual preview aesthetics
  const [frameFinish, setFrameFinish] = useState(FRAME_FINISHES[0]);
  const [matColor, setMatColor] = useState(MAT_COLORS[0]);

  const toDisplay = (inches: number) =>
    unit === "cm" ? Number((inches * 2.54).toFixed(1)) : Number(inches.toFixed(2));
  const fromDisplay = (val: number) => (unit === "cm" ? val / 2.54 : val);

  const calc = useMemo(() => {
    const safePrintW = Math.max(2, Math.min(60, printW || 11));
    const safePrintH = Math.max(2, Math.min(60, printH || 14));
    const safeOverlap = Math.max(0, Math.min(0.75, overlapPerSide));

    const openingW = Math.max(1, safePrintW - safeOverlap * 2);
    const openingH = Math.max(1, safePrintH - safeOverlap * 2);

    if (mode === "from-print") {
      const sideBorder = Math.max(0.5, Math.min(8, borderW || 2.5));
      const topBorder = sideBorder;
      const bottomBorder = bottomWeighted ? sideBorder + 0.5 : sideBorder;

      const exactOuterW = openingW + sideBorder * 2;
      const exactOuterH = openingH + topBorder + bottomBorder;

      // Find nearest commercial standard frame that fits >= exactOuterW x exactOuterH (respecting orientation)
      const isLandscape = safePrintW > safePrintH;
      const candidates = STANDARD_FRAMES_IN.map((f) => {
        const fw = isLandscape ? Math.max(f.w, f.h) : Math.min(f.w, f.h);
        const fh = isLandscape ? Math.min(f.w, f.h) : Math.max(f.w, f.h);
        return { w: fw, h: fh };
      });

      const fitting = candidates.find(
        (c) => c.w >= exactOuterW - 0.5 && c.h >= exactOuterH - 0.5 && c.w > safePrintW + 1 && c.h > safePrintH + 1
      );
      const nearest = fitting || candidates[candidates.length - 1];
      const stdSide = Math.max(0.5, (nearest.w - openingW) / 2);
      const stdTop = bottomWeighted
        ? Math.max(0.5, (nearest.h - openingH - 0.5) / 2)
        : Math.max(0.5, (nearest.h - openingH) / 2);
      const stdBottom = Math.max(0.5, nearest.h - openingH - stdTop);

      return {
        outerW: exactOuterW,
        outerH: exactOuterH,
        openingW,
        openingH,
        leftBorder: sideBorder,
        rightBorder: sideBorder,
        topBorder,
        bottomBorder,
        nearestStandard: nearest,
        stdSide,
        stdTop,
        stdBottom,
        fitsExisting: true,
        fitWarning: "",
      };
    } else {
      const safeFrameW = Math.max(4, Math.min(72, frameW || 16));
      const safeFrameH = Math.max(4, Math.min(72, frameH || 20));
      const availW = safeFrameW - openingW;
      const availH = safeFrameH - openingH;

      const fitsExisting = availW >= 1 && availH >= 1;
      const leftBorder = Math.max(0, availW / 2);
      const rightBorder = leftBorder;
      const topBorder = bottomWeighted
        ? Math.max(0, (availH - 0.5) / 2)
        : Math.max(0, availH / 2);
      const bottomBorder = Math.max(0, availH - topBorder);

      let fitWarning = "";
      if (!fitsExisting) {
        fitWarning =
          "Your artwork is too large for this frame with a mat (minimum 0.5\" border per side recommended). Try a larger frame or trim the artwork.";
      } else if (Math.abs(leftBorder - topBorder) > 1.75) {
        fitWarning =
          "Notice: unequal side vs. top/bottom borders exceed 1.75\". A custom aspect-matched frame will look more balanced.";
      }

      return {
        outerW: safeFrameW,
        outerH: safeFrameH,
        openingW,
        openingH,
        leftBorder,
        rightBorder,
        topBorder,
        bottomBorder,
        nearestStandard: { w: safeFrameW, h: safeFrameH },
        stdSide: leftBorder,
        stdTop: topBorder,
        stdBottom: bottomBorder,
        fitsExisting,
        fitWarning,
      };
    }
  }, [mode, printW, printH, borderW, overlapPerSide, bottomWeighted, frameW, frameH]);

  // Scale visual preview proportionally inside a 290x320 box
  const preview = useMemo(() => {
    const maxBoxW = 270;
    const maxBoxH = 300;
    const scale = Math.min(maxBoxW / calc.outerW, maxBoxH / calc.outerH);
    const framePxW = Math.max(120, Math.round(calc.outerW * scale));
    const framePxH = Math.max(120, Math.round(calc.outerH * scale));
    const padL = Math.max(8, Math.round(calc.leftBorder * scale));
    const padR = Math.max(8, Math.round(calc.rightBorder * scale));
    const padT = Math.max(8, Math.round(calc.topBorder * scale));
    const padB = Math.max(8, Math.round(calc.bottomBorder * scale));
    return { framePxW, framePxH, padL, padR, padT, padB };
  }, [calc]);

  const queryFrameLabel = `${Math.round(calc.nearestStandard.w)}x${Math.round(calc.nearestStandard.h)}`;
  const queryPrintLabel = `${Number(printW.toFixed(1))}x${Number(printH.toFixed(1))}`;

  return (
    <div
      id="simulator"
      className="mx-auto max-w-6xl rounded-3xl border border-white/15 bg-white text-[#0f172a] shadow-[0_32px_70px_-28px_rgba(0,0,0,0.65)]"
    >
      {/* Top Mode & Unit Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ede9df] bg-[#faf8f4] px-5 py-4 sm:px-7 rounded-t-3xl">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Simulator Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "from-print"}
            onClick={() => setMode("from-print")}
            className={`rounded-xl px-4 py-2 font-display text-xs font-bold transition sm:text-sm ${
              mode === "from-print"
                ? "bg-[#0b1820] text-white shadow-sm"
                : "border border-[#d6cfc2] bg-white text-[#475569] hover:text-[#0b1820]"
            }`}
          >
            1. Start from Print Size
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "from-frame"}
            onClick={() => setMode("from-frame")}
            className={`rounded-xl px-4 py-2 font-display text-xs font-bold transition sm:text-sm ${
              mode === "from-frame"
                ? "bg-[#0b1820] text-white shadow-sm"
                : "border border-[#d6cfc2] bg-white text-[#475569] hover:text-[#0b1820]"
            }`}
          >
            2. Start from Existing Frame
          </button>
        </div>

        <div className="inline-flex rounded-xl border border-[#d6cfc2] bg-white p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`rounded-lg px-3 py-1 transition ${
              unit === "in" ? "bg-[#b45309] text-white" : "text-[#475569]"
            }`}
          >
            Inches (in)
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`rounded-lg px-3 py-1 transition ${
              unit === "cm" ? "bg-[#b45309] text-white" : "text-[#475569]"
            }`}
          >
            Metric (cm)
          </button>
        </div>
      </div>

      {/* Main 2-Column Interactive Grid */}
      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1.15fr_0.95fr]">
        {/* Controls Column */}
        <div className="space-y-6">
          {mode === "from-frame" && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                  Existing Frame Interior Size (Rabbet / Glass Size)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FRAME_PRESETS.map((fp) => (
                    <button
                      key={fp.label}
                      type="button"
                      onClick={() => {
                        setFrameW(fp.w);
                        setFrameH(fp.h);
                      }}
                      className="rounded-full border border-amber-300 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0b1820] hover:bg-amber-100"
                    >
                      {fp.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-[#334155]">
                  Frame Width ({unit})
                  <input
                    type="number"
                    step={unit === "cm" ? 0.5 : 0.25}
                    min={4}
                    max={180}
                    value={toDisplay(frameW)}
                    onChange={(e) => setFrameW(fromDisplay(parseFloat(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-[#d6cfc2] bg-white px-3 py-2 font-mono text-sm font-bold text-[#0b1820]"
                  />
                </label>
                <label className="text-xs font-semibold text-[#334155]">
                  Frame Height ({unit})
                  <input
                    type="number"
                    step={unit === "cm" ? 0.5 : 0.25}
                    min={4}
                    max={180}
                    value={toDisplay(frameH)}
                    onChange={(e) => setFrameH(fromDisplay(parseFloat(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-[#d6cfc2] bg-white px-3 py-2 font-mono text-sm font-bold text-[#0b1820]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Print / Artwork Size */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0b1820]">
                Print / Artwork Dimensions
              </p>
              <button
                type="button"
                onClick={() => {
                  const w = printW;
                  setPrintW(printH);
                  setPrintH(w);
                  if (mode === "from-frame") {
                    const fw = frameW;
                    setFrameW(frameH);
                    setFrameH(fw);
                  }
                }}
                className="rounded-lg border border-[#d6cfc2] bg-[#faf8f4] px-2.5 py-1 text-[11px] font-bold text-[#0b1820] hover:border-[#b45309]"
              >
                ⇄ Flip Orientation
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRINT_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setPrintW(p.w);
                    setPrintH(p.h);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    Math.abs(printW - p.w) < 0.05 && Math.abs(printH - p.h) < 0.05
                      ? "border-[#b45309] bg-amber-50 text-[#92400e]"
                      : "border-[#d6cfc2] bg-white text-[#475569] hover:border-[#b45309]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-[#334155]">
                Print Width ({unit})
                <input
                  type="number"
                  step={unit === "cm" ? 0.5 : 0.125}
                  min={2}
                  max={150}
                  value={toDisplay(printW)}
                  onChange={(e) => setPrintW(fromDisplay(parseFloat(e.target.value) || 0))}
                  className="mt-1 w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2.5 font-mono text-sm font-bold text-[#0b1820] focus:border-[#b45309] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-[#334155]">
                Print Height ({unit})
                <input
                  type="number"
                  step={unit === "cm" ? 0.5 : 0.125}
                  min={2}
                  max={150}
                  value={toDisplay(printH)}
                  onChange={(e) => setPrintH(fromDisplay(parseFloat(e.target.value) || 0))}
                  className="mt-1 w-full rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2.5 font-mono text-sm font-bold text-[#0b1820] focus:border-[#b45309] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Mat Border Width & Overlap Controls */}
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === "from-print" ? (
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0b1820]">
                  Visible Mat Border ({fmtVal(borderW, unit)})
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[1.5, 2, 2.5, 3, 4].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBorderW(b)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                        Math.abs(borderW - b) < 0.05
                          ? "border-[#0b1820] bg-[#0b1820] text-white"
                          : "border-[#d6cfc2] bg-white text-[#334155]"
                      }`}
                    >
                      {fmtVal(b, unit)}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={0.25}
                  value={borderW}
                  onChange={(e) => setBorderW(parseFloat(e.target.value))}
                  aria-label="Mat border width in inches"
                  className="mt-2.5 w-full accent-[#b45309]"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                  Calculated Cut Margins
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-[#0b1820]">
                  L/R: {fmtVal(calc.leftBorder, unit)} · Top: {fmtVal(calc.topBorder, unit)} · Bot:{" "}
                  {fmtVal(calc.bottomBorder, unit)}
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0b1820]">
                Artwork Overlap per Side
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  { label: '1/4" Standard', v: 0.25 },
                  { label: '1/8" Tight', v: 0.125 },
                  { label: '0" Float', v: 0 },
                ].map((ov) => (
                  <button
                    key={ov.label}
                    type="button"
                    onClick={() => setOverlapPerSide(ov.v)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                      Math.abs(overlapPerSide - ov.v) < 0.01
                        ? "border-[#0b1820] bg-[#0b1820] text-white"
                        : "border-[#d6cfc2] bg-white text-[#334155]"
                    }`}
                  >
                    {ov.label}
                  </button>
                ))}
              </div>
              <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#334155]">
                <input
                  type="checkbox"
                  checked={bottomWeighted}
                  onChange={(e) => setBottomWeighted(e.target.checked)}
                  className="h-4 w-4 accent-[#b45309]"
                />
                Bottom-Weighted Museum Mat (+0.5&quot; bottom)
              </label>
            </div>
          </div>

          {/* Results Readout Box */}
          <div className="grid gap-3 rounded-2xl bg-[#0b1820] p-4 text-white sm:grid-cols-3">
            <div className="rounded-xl bg-white/8 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Exact Outer Mat / Frame
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold">
                {fmtVal(calc.outerW, unit)} × {fmtVal(calc.outerH, unit)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">Outer mat board cut size</p>
            </div>

            <div className="rounded-xl bg-white/8 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#34d399]">
                Mat Window Opening
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold">
                {fmtVal(calc.openingW, unit)} × {fmtVal(calc.openingH, unit)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">
                Holds print with {fmtVal(overlapPerSide, unit)}/side lip
              </p>
            </div>

            <div className="rounded-xl border border-amber-400/30 bg-amber-500/15 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                {mode === "from-print" ? "Nearest Standard Frame" : "Mat Margin Split"}
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-amber-200">
                {fmtVal(calc.nearestStandard.w, unit)} × {fmtVal(calc.nearestStandard.h, unit)}
              </p>
              <p className="mt-0.5 text-[11px] text-amber-100/90">
                Sides {fmtVal(calc.stdSide, unit)} · T/B {fmtVal(calc.stdTop, unit)}/
                {fmtVal(calc.stdBottom, unit)}
              </p>
            </div>
          </div>

          {calc.fitWarning && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
              {calc.fitWarning}
            </div>
          )}

          {/* Direct Matched Affiliate CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <AmazonButton
              queryUS={`${queryFrameLabel} picture frame matted to ${queryPrintLabel} acid free`}
              queryES={`marco fotos ${queryFrameLabel} con paspartu ${queryPrintLabel} libre acido`}
              label={`Shop ${queryFrameLabel} Frames Matted for ${queryPrintLabel}`}
            />
            <AmazonButton
              queryUS={`${queryFrameLabel} pre-cut mat board ${queryPrintLabel} opening acid free`}
              queryES={`paspartu precortado ${queryFrameLabel} abertura ${queryPrintLabel}`}
              label="Shop Pre-Cut Mats"
              className="!bg-none !bg-[#0b1820] hover:!bg-[#1e293b]"
            />
          </div>
        </div>

        {/* Live Visual Scaled Preview Column */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#e2ddd2] bg-gradient-to-b from-[#f4f1ea] to-[#ebe6db] p-5">
          <div className="w-full text-center">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748b]">
              Live Scaled Proportions &amp; 45° Bevel Preview
            </p>
          </div>

          {/* Scaled Frame + Mat + Artwork Box */}
          <div className="my-5 flex min-h-[310px] items-center justify-center">
            <div
              className="relative flex items-center justify-center shadow-[0_24px_45px_-16px_rgba(11,24,32,0.55)] transition-all duration-300"
              style={{
                width: `${preview.framePxW}px`,
                height: `${preview.framePxH}px`,
                backgroundColor: matColor.bg,
                border: `11px solid ${frameFinish.color}`,
                outline: `2px solid ${frameFinish.border}`,
                paddingLeft: `${preview.padL}px`,
                paddingRight: `${preview.padR}px`,
                paddingTop: `${preview.padT}px`,
                paddingBottom: `${preview.padB}px`,
              }}
            >
              {/* Mat Bevel + Print Artwork */}
              <div
                className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden shadow-inner transition-all duration-300"
                style={{
                  border: `2.5px solid ${matColor.bevel}`,
                  boxShadow: "inset 0 2px 6px rgba(0,0,0,0.28)",
                  background:
                    "linear-gradient(155deg, #223b4a 0%, #375a66 42%, #c98c54 80%, #e7c28e 100%)",
                }}
              >
                <div className="pointer-events-none absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_75%_22%,#fff_0%,transparent_42%)]" />
                <span className="relative rounded-md bg-black/55 px-2.5 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-xs">
                  Window {fmtVal(calc.openingW, unit)} × {fmtVal(calc.openingH, unit)}
                </span>
                <span className="relative mt-1 text-[9px] font-semibold text-white/90">
                  Print {fmtVal(printW, unit)} × {fmtVal(printH, unit)}
                </span>
              </div>
            </div>
          </div>

          {/* Finish & Mat Color Swatches */}
          <div className="w-full space-y-2.5 border-t border-[#ddd6c7] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#475569]">Frame Finish:</span>
              <div className="flex items-center gap-1.5">
                {FRAME_FINISHES.map((ff) => (
                  <button
                    key={ff.id}
                    type="button"
                    title={ff.name}
                    onClick={() => setFrameFinish(ff)}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      frameFinish.id === ff.id ? "scale-110 border-[#b45309]" : "border-white"
                    }`}
                    style={{ backgroundColor: ff.color }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#475569]">Mat Board:</span>
              <div className="flex items-center gap-1.5">
                {MAT_COLORS.map((mc) => (
                  <button
                    key={mc.id}
                    type="button"
                    onClick={() => setMatColor(mc)}
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      matColor.id === mc.id
                        ? "border-[#0b1820] bg-[#0b1820] text-white"
                        : "border-[#cbd5e1] bg-white text-[#334155]"
                    }`}
                  >
                    {mc.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
