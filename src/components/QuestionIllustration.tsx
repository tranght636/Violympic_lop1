import { useState } from "react";
import { ImageCrop, QuestionDiagramId } from "../types/quiz";

interface QuestionIllustrationProps {
  image?: string;
  imageCrop?: ImageCrop;
  diagramId?: QuestionDiagramId;
  alt: string;
  compact?: boolean;
  interactiveEssayValues?: string[];
  onInteractiveEssayChange?: (blankIndex: number, value: string) => void;
}

const TOMATO_ITEMS = [
  "7 - 4",
  "6 + 3",
  "10 - 2",
  "4 + 1",
  "9 - 7",
  "1 + 7",
  "3 + 5",
];

function drawStarPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
  }
  return pts.join(" ");
}

function drawDuckFigure(
  tx: number,
  ty: number,
  scale: number,
  options: { silhouette?: boolean; flip?: boolean; missingExtras?: boolean } = {}
) {
  const { silhouette = false, flip = false, missingExtras = false } = options;
  const fillBody = silhouette ? "#1E293B" : "#FACC15";
  const fillWing = silhouette ? "#1E293B" : "#F59E0B";
  const fillBeak = silhouette ? "#1E293B" : "#EA580C";
  const stroke = silhouette ? "#1E293B" : "#0F172A";
  const transform = flip
    ? `translate(${tx}, ${ty}) scale(${-scale}, ${scale})`
    : `translate(${tx}, ${ty}) scale(${scale})`;

  return (
    <g transform={transform}>
      {/* Feet */}
      <path
        d="M-10,24 L-10,33 M-15,33 L-6,33 M8,24 L8,33 M3,33 L13,33"
        stroke={silhouette ? "#1E293B" : "#EA580C"}
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tail */}
      {!missingExtras && (
        <polygon points="-22,6 -33,-3 -20,16" fill={fillBody} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      )}
      {/* Body */}
      <ellipse cx="-2" cy="11" rx="21" ry="15" fill={fillBody} stroke={stroke} strokeWidth="2.2" />
      {/* Raised Wing */}
      {!missingExtras && (
        <path
          d="M-14,4 C-28,-8 -10,-16 -2,-2 Z"
          fill={fillWing}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {/* Head */}
      <circle cx="12" cy="-10" r="12" fill={fillBody} stroke={stroke} strokeWidth="2.2" />
      {/* Head Crest */}
      {!missingExtras && (
        <path
          d="M7,-21 C4,-31 12,-31 12,-21 C15,-29 21,-26 16,-19"
          fill={fillWing}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {/* Beak */}
      <polygon points="22,-13 34,-9 22,-4" fill={fillBeak} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      {/* Eye */}
      {!silhouette && <circle cx="16" cy="-13" r="2.2" fill="#0F172A" />}
    </g>
  );
}

function drawMouse(cx: number, cy: number, facingRight: boolean, key: string) {
  const dir = facingRight ? 1 : -1;
  return (
    <g key={key} transform={`translate(${cx}, ${cy}) scale(${dir}, 1)`}>
      {/* Tail */}
      <path
        d="M-20,6 C-30,4 -33,-6 -26,-9"
        fill="none"
        stroke="#EC4899"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Back ear */}
      <circle cx="8" cy="-12" r="7" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
      <circle cx="8" cy="-12" r="3.6" fill="#FBCFE8" />
      {/* Body */}
      <ellipse cx="-2" cy="4" rx="18" ry="11" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.2" />
      {/* Head */}
      <path
        d="M6,-5 C15,-7 25,0 26,5 C24,10 14,12 6,10 Z"
        fill="#E2E8F0"
        stroke="#0F172A"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Front ear */}
      <circle cx="13" cy="-9" r="6.5" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
      <circle cx="13" cy="-9" r="3.3" fill="#FBCFE8" />
      {/* Eye & Nose */}
      <circle cx="17" cy="1" r="1.9" fill="#0F172A" />
      <circle cx="26" cy="5" r="2.6" fill="#EC4899" />
      {/* Whiskers */}
      <line x1="25" y1="4" x2="32" y2="1" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="25" y1="6" x2="32" y2="8" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
      {/* Feet */}
      <ellipse cx="-9" cy="15" rx="4" ry="2.2" fill="#FBCFE8" stroke="#0F172A" strokeWidth="1.5" />
      <ellipse cx="9" cy="15" rx="4" ry="2.2" fill="#FBCFE8" stroke="#0F172A" strokeWidth="1.5" />
    </g>
  );
}

export function QuestionIllustration({
  image,
  imageCrop,
  diagramId,
  alt,
  compact = false,
  interactiveEssayValues,
  onInteractiveEssayChange,
}: QuestionIllustrationProps) {
  const [hasError, setHasError] = useState(false);
  const maxHeightClass = compact ? "max-h-36" : "max-h-64 sm:max-h-72";

  if (diagramId === "house-geometry") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 260 220"
          width={260}
          height={220}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "260 / 220" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          <g
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="35,205 225,205 225,110 130,15 35,110" />
            <line x1="35" y1="110" x2="225" y2="110" />
            <line x1="130" y1="110" x2="130" y2="205" />
            <line x1="35" y1="110" x2="130" y2="205" />
            <line x1="82.5" y1="62.5" x2="177.5" y2="157.5" />
            <line x1="130" y1="110" x2="82.5" y2="157.5" />
            <line x1="177.5" y1="157.5" x2="130" y2="205" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "triangle-count-9") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 240 175"
          width={240}
          height={175}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "240 / 175" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          <g
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="14,85.5 137,15 220,156 53,156" />
            <line x1="137" y1="15" x2="53" y2="156" />
            <line x1="14" y1="85.5" x2="95" y2="85.5" />
            <line x1="53" y1="156" x2="178.5" y2="85.5" />
            <line x1="95" y1="85.5" x2="140" y2="156" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "tomato-expressions") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
        <svg
          viewBox="0 0 700 108"
          width={700}
          height={108}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "700 / 108" }}
          className={`block w-full ${compact ? "max-h-24" : "max-h-32"}`}
        >
          {TOMATO_ITEMS.map((expr, idx) => {
            const cx = 50 + idx * 100;
            return (
              <g key={expr}>
                <ellipse
                  cx={cx}
                  cy={63}
                  rx={43}
                  ry={34}
                  fill="#FFF7F5"
                  stroke="#0F172A"
                  strokeWidth="2.4"
                />
                <path
                  d={`M${cx - 16},31 L${cx - 6},24 L${cx - 10},13 L${cx},22 L${cx + 3},9 L${cx + 7},22 L${cx + 16},14 L${cx + 10},25 L${cx + 18},31 L${cx + 6},31 L${cx},37 L${cx - 6},31 Z`}
                  fill="#DCFCE7"
                  stroke="#0F172A"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <text
                  x={cx}
                  y={69}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="18"
                  fontWeight="800"
                  fontFamily="Plus Jakarta Sans, Nunito, sans-serif"
                >
                  {expr}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (diagramId === "grid-2x3") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 264 180"
          width={264}
          height={180}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "264 / 180" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          <g fill="#FCD34D" stroke="#0F172A" strokeWidth="2.6" strokeLinejoin="round">
            <rect x="12" y="10" width="240" height="160" />
            <line x1="92" y1="10" x2="92" y2="170" />
            <line x1="172" y1="10" x2="172" y2="170" />
            <line x1="12" y1="90" x2="252" y2="90" />
          </g>
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-grid-diagonal") {
    const cell = 64;
    const ox = 14;
    const oy = 14;
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 220 220"
          width={220}
          height={220}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "220 / 220" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          {/* 3x3 cells */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`cell-${r}-${c}`}
                x={ox + c * cell}
                y={oy + r * cell}
                width={cell}
                height={cell}
                fill={r === 1 && c === 1 ? "#FEF3C7" : "#F8FAFC"}
                stroke="#0F172A"
                strokeWidth="2.2"
              />
            ))
          )}
          {/* (0,0) Star */}
          <polygon
            points={drawStarPoints(ox + 32, oy + 32, 18, 8)}
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* (0,1) Circle */}
          <circle cx={ox + 96} cy={oy + 32} r="16" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          {/* (0,2) Triangle */}
          <polygon
            points={`${ox + 160},${oy + 14} ${ox + 178},${oy + 48} ${ox + 142},${oy + 48}`}
            fill="#F87171"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* (1,0) Square */}
          <rect x={ox + 16} y={oy + 80} width="32" height="32" rx="4" fill="#4ADE80" stroke="#0F172A" strokeWidth="2" />
          {/* (1,1) ? */}
          <text
            x={ox + 96}
            y={oy + 107}
            textAnchor="middle"
            fill="#B45309"
            fontSize="32"
            fontWeight="900"
            fontFamily="Plus Jakarta Sans, Nunito, sans-serif"
          >
            ?
          </text>
          {/* (1,2) Circle */}
          <circle cx={ox + 160} cy={oy + 96} r="16" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          {/* (2,0) Diamond */}
          <polygon
            points={`${ox + 32},${oy + 142} ${ox + 49},${oy + 160} ${ox + 32},${oy + 178} ${ox + 15},${oy + 160}`}
            fill="#FB923C"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* (2,1) Square */}
          <rect x={ox + 80} y={oy + 144} width="32" height="32" rx="4" fill="#4ADE80" stroke="#0F172A" strokeWidth="2" />
          {/* (2,2) Star */}
          <polygon
            points={drawStarPoints(ox + 160, oy + 160, 18, 8)}
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-6-triangles") {
    const triPts = (cx: number, cy: number) =>
      `${cx},${cy - 14} ${cx + 15},${cy + 12} ${cx - 15},${cy + 12}`;
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 460 155"
          width={460}
          height={155}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "460 / 155" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {/* Panel A: 2 triangles, 6 circles */}
          <rect x="8" y="10" width="212" height="135" rx="14" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <text x="22" y="34" fill="#0F172A" fontSize="18" fontWeight="900">a)</text>
          {[
            [68, 52],
            [114, 52],
          ].map(([x, y], i) => (
            <polygon
              key={`a-tri-${i}`}
              points={triPts(x, y)}
              fill="#FBBF24"
              stroke="#0F172A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ))}
          {[
            [160, 52],
            [194, 52],
            [68, 106],
            [110, 106],
            [152, 106],
            [194, 106],
          ].map(([x, y], i) => (
            <circle key={`a-cir-${i}`} cx={x} cy={y} r="13" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          ))}

          {/* Panel B: 6 triangles, 2 circles */}
          <rect x="240" y="10" width="212" height="135" rx="14" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <text x="254" y="34" fill="#0F172A" fontSize="18" fontWeight="900">b)</text>
          {[
            [300, 52],
            [342, 52],
            [384, 52],
            [426, 52],
            [300, 106],
            [342, 106],
          ].map(([x, y], i) => (
            <polygon
              key={`b-tri-${i}`}
              points={triPts(x, y)}
              fill="#34D399"
              stroke="#0F172A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ))}
          {[
            [388, 106],
            [426, 106],
          ].map(([x, y], i) => (
            <circle key={`b-cir-${i}`} cx={x} cy={y} r="13" fill="#F472B6" stroke="#0F172A" strokeWidth="2" />
          ))}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-row-orange-girl") {
    const kids = [
      { x: 64, isGirl: false, shirt: "#0284C7", label: "Nam" },
      { x: 132, isGirl: false, shirt: "#16A34A", label: "Nam" },
      { x: 204, isGirl: true, shirt: "#F97316", label: "Áo cam" },
      { x: 276, isGirl: true, shirt: "#EC4899", label: "Nữ" },
      { x: 344, isGirl: false, shirt: "#EAB308", label: "Nam" },
    ];
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 410 158"
          width={410}
          height={158}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "410 / 158" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {/* Green chalkboard at top so everyone faces forward away from viewer */}
          <rect x="35" y="8" width="340" height="28" rx="6" fill="#15803D" stroke="#854D0E" strokeWidth="3" />
          <text x="205" y="27" textAnchor="middle" fill="#FEF9C3" fontSize="12" fontWeight="800">
            BẢNG LỚP HỌC (Các bạn ngồi hướng mặt lên bảng)
          </text>

          {/* Bench */}
          <rect x="24" y="114" width="362" height="14" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2" />

          {kids.map((k, idx) => (
            <g key={idx}>
              {/* Torso seen from behind */}
              <path
                d={`M${k.x - 19},114 L${k.x - 15},77 C${k.x - 15},70 ${k.x + 15},70 ${k.x + 15},77 L${k.x + 19},114 Z`}
                fill={k.shirt}
                stroke="#0F172A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Head seen from behind */}
              <circle cx={k.x} cy="58" r="14" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
              {k.isGirl ? (
                <>
                  {/* Back hair + pigtails */}
                  <circle cx={k.x} cy="56" r="14.5" fill="#1E293B" />
                  <circle cx={k.x - 16} cy="62" r="6" fill="#1E293B" />
                  <circle cx={k.x + 16} cy="62" r="6" fill="#1E293B" />
                  <circle cx={k.x - 12} cy="57" r="2.8" fill="#F43F5E" />
                  <circle cx={k.x + 12} cy="57" r="2.8" fill="#F43F5E" />
                </>
              ) : (
                /* Short hair for boys */
                <path
                  d={`M${k.x - 14},61 C${k.x - 15},40 ${k.x + 15},40 ${k.x + 14},61 C${k.x + 8},67 ${k.x - 8},67 ${k.x - 14},61 Z`}
                  fill="#1E293B"
                />
              )}
              <text
                x={k.x}
                y="146"
                textAnchor="middle"
                fill={k.shirt === "#F97316" ? "#C2410C" : "#334155"}
                fontSize="12"
                fontWeight="800"
              >
                {k.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-ducks-5-2") {
    const drawDuck = (cx: number, cy: number, key: string) => (
      <g key={key} transform={`translate(${cx}, ${cy})`}>
        <ellipse cx="0" cy="7" rx="14" ry="10" fill="#FDE047" stroke="#0F172A" strokeWidth="2" />
        <path d="M-8,4 C-2,-2 6,2 2,9 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="9" cy="-5" r="7.5" fill="#FDE047" stroke="#0F172A" strokeWidth="2" />
        <polygon points="15,-7 23,-4 15,-1" fill="#F97316" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="11" cy="-7" r="1.5" fill="#0F172A" />
      </g>
    );
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 380 120"
          width={380}
          height={120}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "380 / 120" }}
          className={`block w-full ${maxHeightClass}`}
        >
          <rect x="8" y="8" width="222" height="104" rx="18" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="2" />
          <rect x="246" y="8" width="126" height="104" rx="18" fill="#FEF9C3" stroke="#FDE047" strokeWidth="2" />
          {[
            [45, 42],
            [115, 40],
            [185, 42],
            [80, 82],
            [155, 82],
          ].map(([x, y], i) => drawDuck(x, y, `d1-${i}`))}
          {[
            [282, 62],
            [338, 62],
          ].map(([x, y], i) => drawDuck(x, y, `d2-${i}`))}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-cubes-count") {
    const drawCube = (x: number, y: number, front: string, top: string, side: string, key: string) => {
      const s = 32;
      const dx = 12;
      const dy = -10;
      return (
        <g key={key} stroke="#0F172A" strokeWidth="1.9" strokeLinejoin="round">
          <polygon points={`${x},${y} ${x + dx},${y + dy} ${x + s + dx},${y + dy} ${x + s},${y}`} fill={top} />
          <polygon points={`${x + s},${y} ${x + s + dx},${y + dy} ${x + s + dx},${y + s + dy} ${x + s},${y + s}`} fill={side} />
          <rect x={x} y={y} width={s} height={s} fill={front} />
        </g>
      );
    };
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 280 155"
          width={280}
          height={155}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "280 / 155" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          {/* Cute Boy playing on left */}
          <circle cx="58" cy="48" r="18" fill="#FDE68A" stroke="#0F172A" strokeWidth="2.2" />
          <path d="M40,46 C40,26 76,26 76,46 C70,38 46,38 40,46 Z" fill="#1E293B" />
          <circle cx="52" cy="49" r="2" fill="#0F172A" />
          <circle cx="64" cy="49" r="2" fill="#0F172A" />
          <path d="M53,56 Q58,61 63,56" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <path d="M36,120 L41,72 C42,66 74,66 75,72 L80,120 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="76" y1="84" x2="106" y2="76" stroke="#FDE68A" strokeWidth="8" strokeLinecap="round" />
          <line x1="76" y1="84" x2="106" y2="76" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />

          {/* Floor line */}
          <line x1="20" y1="138" x2="262" y2="138" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />

          {/* 6 visible unit cubes in 3-2-1 staircase (zero hidden cubes) */}
          {drawCube(126, 102, "#38BDF8", "#BAE6FD", "#0284C7", "c1")}
          {drawCube(158, 102, "#4ADE80", "#BBF7D0", "#16A34A", "c2")}
          {drawCube(190, 102, "#FB923C", "#FED7AA", "#EA580C", "c3")}
          {drawCube(126, 70, "#FACC15", "#FEF08A", "#CA8A04", "c4")}
          {drawCube(158, 70, "#F472B6", "#FBCFE8", "#DB2777", "c5")}
          {drawCube(126, 38, "#A78BFA", "#DDD6FE", "#7C3AED", "c6")}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-boys-girls-count") {
    const drawKid = (cx: number, cy: number, isBoy: boolean, color: string, key: string) => (
      <g key={key} transform={`translate(${cx}, ${cy})`}>
        {isBoy ? (
          <>
            {/* Boy */}
            <path d="M-12,20 L12,20 L14,44 L-14,44 Z" fill={color} stroke="#0F172A" strokeWidth="2" />
            <line x1="-6" y1="44" x2="-6" y2="56" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <line x1="6" y1="44" x2="6" y2="56" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="4" r="14" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
            <path d="M-14,2 C-14,-14 14,-14 14,2 C9,-4 -9,-4 -14,2 Z" fill="#1E293B" />
            <circle cx="-4" cy="4" r="1.8" fill="#0F172A" />
            <circle cx="4" cy="4" r="1.8" fill="#0F172A" />
            <path d="M-4,10 Q0,13 4,10" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Girl */}
            <circle cx="-15" cy="5" r="6" fill="#1E293B" />
            <circle cx="15" cy="5" r="6" fill="#1E293B" />
            <path d="M-10,20 L10,20 L18,46 L-18,46 Z" fill={color} stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
            <line x1="-6" y1="46" x2="-6" y2="56" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <line x1="6" y1="46" x2="6" y2="56" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="4" r="14" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
            <path d="M-14,3 C-14,-14 14,-14 14,3 C7,-5 -7,-5 -14,3 Z" fill="#1E293B" />
            <circle cx="-12" cy="-1" r="3" fill="#F43F5E" />
            <circle cx="12" cy="-1" r="3" fill="#F43F5E" />
            <circle cx="-4" cy="4" r="1.8" fill="#0F172A" />
            <circle cx="4" cy="4" r="1.8" fill="#0F172A" />
            <path d="M-4,10 Q0,13 4,10" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
      </g>
    );
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 420 110"
          width={420}
          height={110}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "420 / 110" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {/* 4 boys + 3 girls alternating */}
          {drawKid(38, 30, true, "#0284C7", "k1")}
          {drawKid(94, 30, false, "#EC4899", "k2")}
          {drawKid(150, 30, true, "#16A34A", "k3")}
          {drawKid(208, 30, false, "#A855F7", "k4")}
          {drawKid(266, 30, true, "#EA580C", "k5")}
          {drawKid(324, 30, false, "#F43F5E", "k6")}
          {drawKid(380, 30, true, "#0D9488", "k7")}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-rectangular-prisms") {
    const drawBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      dx: number,
      dy: number,
      front: string,
      top: string,
      side: string
    ) => (
      <g stroke="#0F172A" strokeWidth="2" strokeLinejoin="round">
        <polygon points={`${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`} fill={top} />
        <polygon points={`${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}`} fill={side} />
        <rect x={x} y={y} width={w} height={h} fill={front} />
      </g>
    );
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 430 130"
          width={430}
          height={130}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "430 / 130" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {/* 1. Quyển sách dày */}
          {drawBox(22, 42, 68, 22, 18, -14, "#38BDF8", "#7DD3FC", "#F8FAFC")}
          <text x="65" y="102" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Quyển sách</text>

          {/* 2. Cục gạch */}
          {drawBox(126, 46, 68, 24, 16, -12, "#EA580C", "#FB923C", "#C2410C")}
          <text x="166" y="102" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Cục gạch</text>

          {/* 3. Hộp bánh */}
          {drawBox(234, 34, 64, 36, 14, -12, "#FACC15", "#FEF08A", "#EAB308")}
          <text x="272" y="102" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Hộp bánh</text>

          {/* 4. Hộp khăn giấy */}
          {drawBox(332, 42, 70, 28, 16, -12, "#34D399", "#A7F3D0", "#10B981")}
          <ellipse cx="375" cy="36" rx="14" ry="3.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
          <text x="374" y="102" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Hộp khăn giấy</text>
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-circles-hexagons") {
    const hexPts = (cx: number, cy: number, r: number) =>
      Array.from({ length: 6 })
        .map((_, i) => {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
        })
        .join(" ");
    const circles = ["5", "1", "6"];
    const hexes = ["?", "2", "9"];
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 300 150"
          width={300}
          height={150}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "300 / 150" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          {circles.map((val, i) => {
            const cx = 60 + i * 90;
            return (
              <g key={`cir-${i}`}>
                <circle cx={cx} cy="40" r="28" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.6" />
                <text x={cx} y="48" textAnchor="middle" fill="#0F172A" fontSize="24" fontWeight="900">
                  {val}
                </text>
              </g>
            );
          })}
          {hexes.map((val, i) => {
            const cx = 60 + i * 90;
            return (
              <g key={`hex-${i}`}>
                <polygon
                  points={hexPts(cx, 112, 30)}
                  fill={val === "?" ? "#FEF3C7" : "#DCFCE7"}
                  stroke={val === "?" ? "#D97706" : "#16A34A"}
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                <text
                  x={cx}
                  y="120"
                  textAnchor="middle"
                  fill={val === "?" ? "#B45309" : "#0F172A"}
                  fontSize="24"
                  fontWeight="900"
                >
                  {val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-scale-4-1-1" || diagramId === "olympic-scale-2-3-3") {
    const leftWeights = diagramId === "olympic-scale-4-1-1" ? ["4", "1", "1"] : ["2", "3", "3"];
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 340 165"
          width={340}
          height={165}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "340 / 165" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          {/* Base & Fulcrum */}
          <rect x="125" y="142" width="90" height="12" rx="4" fill="#64748B" />
          <polygon points="170,104 148,142 192,142" fill="#94A3B8" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Horizontal Beam */}
          <line x1="56" y1="104" x2="284" y2="104" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="170" cy="104" r="5" fill="#0F172A" />

          {/* Left Pan */}
          <rect x="20" y="92" width="112" height="10" rx="4" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
          {leftWeights.map((val, idx) => {
            const x = 28 + idx * 34;
            return (
              <g key={`lw-${idx}`}>
                <rect x={x} y="54" width="30" height="36" rx="7" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.2" />
                <text x={x + 15} y="79" textAnchor="middle" fill="#0F172A" fontSize="18" fontWeight="900">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Right Pan */}
          <rect x="208" y="92" width="112" height="10" rx="4" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
          {["?", "?"].map((val, idx) => {
            const x = 224 + idx * 44;
            return (
              <g key={`rw-${idx}`}>
                <rect x={x} y="54" width="36" height="36" rx="7" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
                <text x={x + 18} y="79" textAnchor="middle" fill="#B45309" fontSize="20" fontWeight="900">
                  {val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-arrow-9-4-1") {
    const val0 = interactiveEssayValues?.[0] ?? "";
    const val1 = interactiveEssayValues?.[1] ?? "";

    if (onInteractiveEssayChange) {
      return (
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-4 shadow-xs sm:gap-2.5 sm:px-6 sm:py-5">
          <div
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border-[2.5px] border-sky-600 bg-sky-100 text-xl font-black text-slate-900 tabular-nums sm:h-16 sm:w-16 sm:text-2xl"
            aria-label="Số bắt đầu 9"
          >
            9
          </div>

          <div className="flex flex-col items-center gap-1 px-0.5 sm:px-1">
            <span className="rounded-md border border-red-500 bg-red-100 px-2 py-0.5 text-xs font-black text-red-700 tabular-nums sm:text-sm">
              - 4
            </span>
            <svg viewBox="0 0 64 12" width={64} height={12} aria-hidden="true" className="h-3 w-12 sm:w-16">
              <line x1="2" y1="6" x2="54" y2="6" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
              <polygon points="62,6 52,1 52,11" fill="#0F172A" />
            </svg>
          </div>

          <input
            type="text"
            inputMode="numeric"
            value={val0}
            onChange={(e) => onInteractiveEssayChange(0, e.target.value)}
            placeholder="..."
            aria-label="Điền số vào ô hình tròn thứ nhất"
            className={`h-13 w-13 shrink-0 rounded-full border-[2.5px] text-center text-xl font-black tabular-nums transition-colors focus:border-sky-600 focus:bg-sky-50 focus:text-sky-900 focus:ring-2 focus:ring-sky-200 focus:outline-none sm:h-16 sm:w-16 sm:text-2xl ${
              val0.trim()
                ? "border-sky-600 bg-sky-50 text-sky-900"
                : "border-amber-500 bg-amber-100 text-amber-800 placeholder:text-amber-700"
            }`}
          />

          <div className="flex flex-col items-center gap-1 px-0.5 sm:px-1">
            <span className="rounded-md border border-red-500 bg-red-100 px-2 py-0.5 text-xs font-black text-red-700 tabular-nums sm:text-sm">
              - 1
            </span>
            <svg viewBox="0 0 64 12" width={64} height={12} aria-hidden="true" className="h-3 w-12 sm:w-16">
              <line x1="2" y1="6" x2="54" y2="6" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
              <polygon points="62,6 52,1 52,11" fill="#0F172A" />
            </svg>
          </div>

          <input
            type="text"
            inputMode="numeric"
            value={val1}
            onChange={(e) => onInteractiveEssayChange(1, e.target.value)}
            placeholder="?"
            aria-label="Điền số vào ô hình tròn thứ hai"
            className={`h-13 w-13 shrink-0 rounded-full border-[2.5px] text-center text-xl font-black tabular-nums transition-colors focus:border-sky-600 focus:bg-sky-50 focus:text-sky-900 focus:ring-2 focus:ring-sky-200 focus:outline-none sm:h-16 sm:w-16 sm:text-2xl ${
              val1.trim()
                ? "border-sky-600 bg-sky-50 text-sky-900"
                : "border-amber-500 bg-amber-100 text-amber-800 placeholder:text-amber-700"
            }`}
          />
        </div>
      );
    }

    const display0 = val0.trim() || "...";
    const display1 = val1.trim() || "?";

    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 360 95"
          width={360}
          height={95}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "360 / 95" }}
          className={`block w-full ${maxHeightClass}`}
        >
          <circle cx="48" cy="56" r="24" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <text x="48" y="64" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="900">9</text>

          <line x1="76" y1="56" x2="146" y2="56" stroke="#0F172A" strokeWidth="2.6" />
          <polygon points="146,56 138,51 138,61" fill="#0F172A" />
          <rect x="94" y="20" width="36" height="22" rx="6" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.6" />
          <text x="112" y="36" textAnchor="middle" fill="#B91C1C" fontSize="14" fontWeight="900">- 4</text>

          <circle cx="180" cy="56" r="24" fill={val0.trim() ? "#E0F2FE" : "#FEF3C7"} stroke={val0.trim() ? "#0284C7" : "#D97706"} strokeWidth="2.5" />
          <text x="180" y="64" textAnchor="middle" fill={val0.trim() ? "#0F172A" : "#B45309"} fontSize="22" fontWeight="900">{display0}</text>

          <line x1="208" y1="56" x2="278" y2="56" stroke="#0F172A" strokeWidth="2.6" />
          <polygon points="278,56 270,51 270,61" fill="#0F172A" />
          <rect x="226" y="20" width="36" height="22" rx="6" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.6" />
          <text x="244" y="36" textAnchor="middle" fill="#B91C1C" fontSize="14" fontWeight="900">- 1</text>

          <circle cx="312" cy="56" r="24" fill={val1.trim() ? "#E0F2FE" : "#FEF3C7"} stroke={val1.trim() ? "#0284C7" : "#D97706"} strokeWidth="2.5" />
          <text x="312" y="64" textAnchor="middle" fill={val1.trim() ? "#0F172A" : "#B45309"} fontSize="22" fontWeight="900">{display1}</text>
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-arrow-plus2-8") {
    const val0 = interactiveEssayValues?.[0] ?? "";

    if (onInteractiveEssayChange) {
      return (
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-xs sm:gap-3 sm:px-6 sm:py-5">
          <input
            type="text"
            inputMode="numeric"
            value={val0}
            onChange={(e) => onInteractiveEssayChange(0, e.target.value)}
            placeholder="?"
            aria-label="Điền số vào ô hình tròn"
            className={`h-13 w-13 shrink-0 rounded-full border-[2.5px] text-center text-xl font-black tabular-nums transition-colors focus:border-sky-600 focus:bg-sky-50 focus:text-sky-900 focus:ring-2 focus:ring-sky-200 focus:outline-none sm:h-16 sm:w-16 sm:text-2xl ${
              val0.trim()
                ? "border-sky-600 bg-sky-50 text-sky-900"
                : "border-amber-500 bg-amber-100 text-amber-800 placeholder:text-amber-700"
            }`}
          />

          <div className="flex flex-col items-center gap-1 px-0.5 sm:px-1">
            <span className="rounded-md border border-emerald-600 bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-800 tabular-nums sm:text-sm">
              + 2
            </span>
            <svg viewBox="0 0 72 12" width={72} height={12} aria-hidden="true" className="h-3 w-14 sm:w-20">
              <line x1="2" y1="6" x2="62" y2="6" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
              <polygon points="70,6 60,1 60,11" fill="#0F172A" />
            </svg>
          </div>

          <div
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border-[2.5px] border-sky-600 bg-sky-100 text-xl font-black text-slate-900 tabular-nums sm:h-16 sm:w-16 sm:text-2xl"
            aria-label="Kết quả bằng 8"
          >
            8
          </div>
        </div>
      );
    }

    const display0 = val0.trim() || "?";

    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 240 95"
          width={240}
          height={95}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "240 / 95" }}
          className={`block w-auto max-w-full ${maxHeightClass}`}
        >
          <circle cx="48" cy="56" r="24" fill={val0.trim() ? "#E0F2FE" : "#FEF3C7"} stroke={val0.trim() ? "#0284C7" : "#D97706"} strokeWidth="2.5" />
          <text x="48" y="64" textAnchor="middle" fill={val0.trim() ? "#0F172A" : "#B45309"} fontSize="22" fontWeight="900">{display0}</text>

          <line x1="76" y1="56" x2="156" y2="56" stroke="#0F172A" strokeWidth="2.6" />
          <polygon points="156,56 148,51 148,61" fill="#0F172A" />
          <rect x="98" y="20" width="40" height="22" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.6" />
          <text x="118" y="36" textAnchor="middle" fill="#15803D" fontSize="14" fontWeight="900">+ 2</text>

          <circle cx="190" cy="56" r="24" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <text x="190" y="64" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="900">8</text>
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-mice-direction") {
    const directions = [true, false, true, true, false, true]; // 4 facing right, 2 facing left
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 460 88"
          width={460}
          height={88}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "460 / 88" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {directions.map((right, idx) => drawMouse(44 + idx * 74, 48, right, `m-${idx}`))}
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-find-shadow") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 420 205"
          width={420}
          height={205}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "420 / 205" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {/* Reference colored duck at top */}
          <rect x="145" y="6" width="130" height="80" rx="14" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
          {drawDuckFigure(210, 48, 0.95)}

          {/* 4 candidate shadows A, B, C, D */}
          {/* A: Flipped */}
          <rect x="12" y="102" width="90" height="94" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {drawDuckFigure(58, 140, 0.85, { silhouette: true, flip: true })}
          <text x="57" y="188" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">A</text>

          {/* B: Exact Match */}
          <rect x="114" y="102" width="90" height="94" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {drawDuckFigure(158, 140, 0.85, { silhouette: true })}
          <text x="159" y="188" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">B</text>

          {/* C: Missing wing, crest, tail */}
          <rect x="216" y="102" width="90" height="94" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {drawDuckFigure(260, 140, 0.85, { silhouette: true, missingExtras: true })}
          <text x="261" y="188" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">C</text>

          {/* D: Cat silhouette */}
          <rect x="318" y="102" width="90" height="94" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <g transform="translate(363, 140)" fill="#1E293B">
            <circle cx="0" cy="10" r="14" />
            <circle cx="0" cy="-9" r="10" />
            <polygon points="-9,-14 -6,-26 0,-17" />
            <polygon points="9,-14 6,-26 0,-17" />
            <path d="M12,14 C24,14 26,-4 18,-6" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          </g>
          <text x="363" y="188" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">D</text>
        </svg>
      </div>
    );
  }

  if (diagramId === "olympic-count-5-thermometer") {
    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3">
        <svg
          viewBox="0 0 460 135"
          width={460}
          height={135}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: "460 / 135" }}
          className={`block w-full ${maxHeightClass}`}
        >
          {/* Hình A: 5 thermometers */}
          <rect x="8" y="8" width="214" height="118" rx="14" fill="#F0F9FF" stroke="#7DD3FC" strokeWidth="2" />
          <text x="20" y="29" fill="#0369A1" fontSize="15" fontWeight="900">Hình A</text>
          {[0, 1, 2, 3, 4].map((i) => {
            const tx = 40 + i * 38;
            return (
              <g key={`th-${i}`} transform={`translate(${tx}, 40)`}>
                <rect x="-5" y="0" width="10" height="48" rx="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
                <circle cx="0" cy="52" r="9" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />
                <rect x="-2" y="16" width="4" height="32" fill="#EF4444" />
                <line x1="2" y1="12" x2="5" y2="12" stroke="#0F172A" strokeWidth="1.4" />
                <line x1="2" y1="22" x2="5" y2="22" stroke="#0F172A" strokeWidth="1.4" />
                <line x1="2" y1="32" x2="5" y2="32" stroke="#0F172A" strokeWidth="1.4" />
              </g>
            );
          })}

          {/* Hình B: 6 hands */}
          <rect x="238" y="8" width="214" height="118" rx="14" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="2" />
          <text x="250" y="29" fill="#C2410C" fontSize="15" fontWeight="900">Hình B</text>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const hx = 262 + i * 34;
            return (
              <g key={`hd-${i}`} transform={`translate(${hx}, 68)`}>
                {/* Palm */}
                <rect x="-8" y="2" width="16" height="18" rx="5" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.6" />
                {/* 4 Fingers */}
                <rect x="-8" y="-12" width="3.5" height="15" rx="1.8" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.3" />
                <rect x="-3.5" y="-16" width="3.5" height="19" rx="1.8" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.3" />
                <rect x="1" y="-14" width="3.5" height="17" rx="1.8" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.3" />
                <rect x="5" y="-9" width="3.5" height="12" rx="1.8" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.3" />
                {/* Thumb */}
                <rect x="-13" y="4" width="6" height="4" rx="2" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.3" />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (diagramId === "violympic-count-5-pics-3") {
    const frameHeightClass = compact ? "h-20" : "h-28 sm:h-32";
    return (
      <div
        role="group"
        aria-label={alt || "Ba hình minh họa để đếm số lượng"}
        className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
          <div className={`flex w-full items-center justify-center overflow-hidden rounded-xl bg-slate-50 ${frameHeightClass}`}>
            <img
              src="/assets/aistudio/image_bc1002d2.png"
              alt="Hình 1"
              className="h-full w-full rounded-lg object-contain"
            />
          </div>
          <span className="mt-1.5 text-sm font-black text-slate-700">Hình 1</span>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
          <div className={`flex w-full items-center justify-center overflow-hidden rounded-xl bg-white ${frameHeightClass}`}>
            <img
              src="/assets/aistudio/image_18800d13.png"
              alt="Hình 2"
              className="h-full w-full rounded-lg object-contain"
            />
          </div>
          <span className="mt-1.5 text-sm font-black text-slate-700">Hình 2</span>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
          <div className={`flex w-full items-center justify-center overflow-hidden rounded-xl bg-slate-50 ${frameHeightClass}`}>
            <svg
              viewBox="0 0 163 82"
              role="img"
              aria-label="Hình 3"
              className="h-full w-full rounded-lg"
              preserveAspectRatio="xMidYMid meet"
            >
              <image
                href="/assets/aistudio/image_613f25ae.png"
                width={163}
                height={109}
                preserveAspectRatio="none"
              />
            </svg>
          </div>
          <span className="mt-1.5 text-sm font-black text-slate-700">Hình 3</span>
        </div>
      </div>
    );
  }

  if (diagramId === "violympic-bird-nest-2") {
    const frameHeightClass = compact ? "h-24" : "h-32 sm:h-40";
    return (
      <div
        role="group"
        aria-label={alt || "Hai hình ảnh con chim và cái tổ"}
        className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
          <div className={`flex w-full items-center justify-center overflow-hidden rounded-xl bg-white ${frameHeightClass}`}>
            <svg
              viewBox="27 10 140 154"
              role="img"
              aria-label="Hình 1"
              className="h-full w-full rounded-lg"
              preserveAspectRatio="xMidYMid meet"
            >
              <image
                href="/assets/aistudio/image_4636af41.png"
                width={624}
                height={172}
                preserveAspectRatio="none"
              />
            </svg>
          </div>
          <span className="mt-1.5 text-sm font-black text-slate-700">Hình 1</span>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
          <div className={`flex w-full items-center justify-center overflow-hidden rounded-xl bg-white ${frameHeightClass}`}>
            <svg
              viewBox="324 10 212 154"
              role="img"
              aria-label="Hình 2"
              className="h-full w-full rounded-lg"
              preserveAspectRatio="xMidYMid meet"
            >
              <image
                href="/assets/aistudio/image_4636af41.png"
                width={624}
                height={172}
                preserveAspectRatio="none"
              />
            </svg>
          </div>
          <span className="mt-1.5 text-sm font-black text-slate-700">Hình 2</span>
        </div>
      </div>
    );
  }

  if (!image) return null;

  if (hasError) {
    return (
      <div className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-500">
        Không tải được hình minh họa: {alt}
      </div>
    );
  }

  if (imageCrop) {
    const [, , vwStr, vhStr] = imageCrop.viewBox.split(/\s+/);
    const vw = Number(vwStr) || 256;
    const vh = Number(vhStr) || 214;

    return (
      <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
        <svg
          viewBox={imageCrop.viewBox}
          width={vw}
          height={vh}
          role="img"
          aria-label={alt}
          style={{ aspectRatio: `${vw} / ${vh}` }}
          className={`block w-auto max-w-full rounded-xl ${maxHeightClass}`}
        >
          <image
            href={image}
            width={imageCrop.width}
            height={imageCrop.height}
            preserveAspectRatio="none"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="inline-flex max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
      <img
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`block h-auto w-auto max-w-full rounded-xl object-contain ${maxHeightClass}`}
      />
    </div>
  );
}

