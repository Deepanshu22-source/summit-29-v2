'use client';

import React, { useEffect, useRef } from 'react';
import { PHASES } from '@/data/curriculum';
import { playClickSfx } from '@/lib/gameSfx';

interface Props {
  selectedPhaseId: number;
  activePhaseId: number;
  completedPhaseIds: number[];
  onSelectNode: (phaseId: number) => void;
}

// 8 winding mountain camp coordinates on a 400 x 225 pixel canvas
const CAMP_POINTS: [number, number][] = [
  [44, 188],  // 1: Phase 0 - First Light (Fatehpur Basecamp)
  [118, 194], // 2: Phase 1 - River Market (SQL Valley)
  [196, 174], // 3: Phase 2 - Iron Bridgeworks (Backend Gorge)
  [140, 140], // 4: Phase 3 - Forest Camp (DSA & Systems)
  [222, 128], // 5: Phase 4 - Starlight Observatory (Math & DL)
  [298, 114], // 6: Phase 5 - Signal Tower (RAG, Evals & Agents)
  [254, 78],  // 7: Phase 6 - Cloud Pass (2028 Depth Spike)
  [334, 46],  // 8: Phase 7 - Summit 2029 (Golden Peak)
];

export default function PixelWorldMap({
  selectedPhaseId,
  activePhaseId,
  completedPhaseIds,
  onSelectNode,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let frame = 0;
    let rafId = 0;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const c = canvas.getContext('2d');
      if (!c) return;

      const rect = (x: number, y: number, w: number, h: number, col: string) => {
        c.fillStyle = col;
        c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
      };

      const poly = (pts: [number, number][], col: string) => {
        c.fillStyle = col;
        c.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
        c.closePath();
        c.fill();
      };

      const tri = (x: number, y: number, w: number, h: number, col: string) => {
        poly(
          [
            [x - w, y],
            [x, y - h],
            [x + w, y],
          ],
          col
        );
      };

      // Deterministic PRNG for trees, stars, and ripples
      let seed = 99;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };

      // 1. Classic Banded Pixel Sky
      const skyBands = ['#5aa9be', '#7ec4cf', '#a8ded9', '#d8efe2', '#ffe6b3', '#ffd28e'];
      skyBands.forEach((col, idx) => rect(0, idx * 18, 400, 19, col));
      rect(0, 108, 400, 117, '#ffd28e');

      // Twinkling high-altitude pixel stars
      const starCoords: [number, number][] = [
        [24, 14], [72, 22], [116, 12], [178, 18], [244, 11], [290, 20], [368, 14], [384, 32],
      ];
      starCoords.forEach(([sx, sy], idx) => {
        const blink = Math.floor(frame / 25 + idx) % 3 === 0;
        rect(sx, sy, 2, 2, blink ? '#ffffff' : '#d6f5ff');
        if (blink) {
          rect(sx - 1, sy, 4, 1, '#ffffff');
          rect(sx, sy - 1, 1, 4, '#ffffff');
        }
      });

      // Pixel Sun with warm halo
      for (let dy = -22; dy <= 22; dy++) {
        const hw = Math.floor(Math.sqrt(Math.max(0, 484 - dy * dy)));
        rect(158 - hw, 44 + dy, hw * 2, 1, '#fff6c7');
      }

      // Animated drifting pixel clouds
      const cloudBase: [number, number, number][] = [
        [30, 38, 28],
        [110, 28, 34],
        [210, 40, 30],
        [285, 62, 38],
      ];
      cloudBase.forEach(([cx, cy, cw], idx) => {
        const x = ((cx + frame * (0.08 + idx * 0.02)) % 440) - 30;
        rect(x, cy, cw, 5, '#fff9eb');
        rect(x + 5, cy - 4, cw - 10, 4, '#ffffff');
        rect(x + 10, cy - 7, cw - 20, 3, '#ffffff');
      });

      // 2. Distant & Mid Snow-Capped Mountain Peaks
      const drawPeak = (x: number, y: number, w: number, h: number) => {
        poly(
          [
            [x - w, y + h],
            [x - w * 0.28, y + h * 0.2],
            [x, y],
            [x + w * 0.3, y + h * 0.24],
            [x + w, y + h],
          ],
          '#7b9bb0'
        );
        // Shadow facet
        poly(
          [
            [x, y],
            [x + w * 0.3, y + h * 0.24],
            [x + w, y + h],
            [x - 8, y + h],
            [x + 6, y + h * 0.48],
          ],
          '#4b6b82'
        );
        // Snow cap
        poly(
          [
            [x - w * 0.38, y + h * 0.34],
            [x, y],
            [x + w * 0.3, y + h * 0.24],
            [x + w * 0.36, y + h * 0.36],
            [x + 8, y + h * 0.32],
            [x - 4, y + h * 0.38],
          ],
          '#fff9f0'
        );
      };

      drawPeak(72, 42, 70, 80);
      drawPeak(248, 34, 65, 84);
      drawPeak(334, 14, 78, 98); // Main 2029 Summit Peak!

      // Layered Alpine Hills & Forests
      poly(
        [
          [0, 92], [75, 102], [140, 86], [202, 100], [274, 72], [346, 94], [400, 74], [400, 225], [0, 225],
        ],
        '#4c867c'
      );
      poly(
        [
          [0, 122], [62, 118], [116, 114], [170, 134], [230, 118], [295, 104], [362, 124], [400, 106], [400, 225], [0, 225],
        ],
        '#73af70'
      );
      poly(
        [
          [0, 160], [56, 142], [130, 154], [212, 144], [268, 156], [352, 136], [400, 156], [400, 225], [0, 225],
        ],
        '#9cc864'
      );

      // Shimmering River Valley at Bottom
      poly(
        [
          [0, 198], [90, 184], [190, 196], [295, 180], [400, 192], [400, 225], [0, 225],
        ],
        '#3a9ad9'
      );
      for (let i = 0; i < 45; i++) {
        const rx = Math.floor(rnd() * 390);
        const ry = 194 + Math.floor(rnd() * 26);
        const shimmer = (Math.floor(frame / 18) + i) % 2 === 0;
        rect(rx, ry, 5 + (i % 4), 1, shimmer ? '#a8ecff' : '#6dc5f5');
      }

      //Foreground river bank
      poly(
        [
          [0, 170], [48, 172], [108, 186], [150, 198], [96, 225], [0, 225],
        ],
        '#69a85b'
      );

      // Pine Trees Function
      const drawPine = (x: number, y: number, h: number, c1: string, c2: string) => {
        rect(x - 1, y - h * 0.45, 2, h * 0.45, '#684932');
        for (let k = 0; k < 3; k++) {
          const py = y - h * (0.16 + k * 0.19);
          const pw = h * (0.26 - k * 0.04);
          tri(x, py, pw, h * 0.42, c1);
          poly(
            [
              [x - pw, py],
              [x, py - h * 0.42],
              [x, py - 1],
            ],
            c2
          );
        }
      };

      for (let i = 0; i < 48; i++) {
        drawPine(
          10 + rnd() * 380,
          118 + rnd() * 58,
          11 + rnd() * 16,
          '#276b58',
          '#3c8d6e'
        );
      }

      // Landmark 1: Basecamp Wooden Cabin (near Camp 1 & 2)
      const drawHut = (x: number, y: number) => {
        rect(x, y, 18, 12, '#ffe0a3');
        rect(x + 3, y + 4, 4, 8, '#6e3f24');
        // Glowing lantern window
        const glow = Math.floor(frame / 15) % 2 === 0 ? '#ffd859' : '#ffae34';
        rect(x + 11, y + 4, 4, 4, glow);
        tri(x + 9, y + 1, 13, 11, '#b8432e');
        rect(x - 2, y, 22, 2, '#7c3222');
      };
      drawHut(18, 168);
      drawHut(92, 174);

      // Landmark 2: Stone & Iron Bridgeworks (near Camp 3)
      rect(176, 166, 38, 4, '#5a4e4d');
      rect(180, 170, 4, 12, '#423837');
      rect(206, 170, 4, 12, '#423837');
      rect(176, 163, 38, 1, '#9c8b88');

      // Landmark 3: Forest Camp Tent & Flickering Campfire (near Camp 4)
      tri(124, 138, 9, 11, '#e67e22');
      tri(124, 138, 4, 7, '#a04000');
      const fireCol = Math.floor(frame / 8) % 2 === 0 ? '#ffcf40' : '#ff6b35';
      rect(134, 135, 3, 3, fireCol);
      rect(135, 133 - (Math.floor(frame / 10) % 2), 1, 2, '#fff3b0');

      // Landmark 4: Starlight Observatory Dome (near Camp 5)
      rect(208, 114, 16, 10, '#e8e4d9');
      poly(
        [
          [208, 114], [212, 107], [220, 107], [224, 114],
        ],
        '#34495e'
      );
      rect(218, 105, 6, 2, '#95a5a6'); // Telescope barrel
      rect(214, 118, 4, 6, '#f39c12');

      // Landmark 5: Signal Tower with Blinking Beacon (near Camp 6)
      poly(
        [
          [308, 112], [312, 88], [314, 88], [318, 112],
        ],
        '#2c3e50'
      );
      rect(310, 96, 6, 1, '#7f8c8d');
      rect(309, 104, 8, 1, '#7f8c8d');
      const beaconOn = Math.floor(frame / 16) % 2 === 0;
      rect(312, 85, 3, 3, beaconOn ? '#00f5d4' : '#0b7285');

      // Landmark 6: Golden 2029 Summit Flag (at Camp 8)
      rect(333, 10, 2, 22, '#2d1e18');
      const wave = Math.floor(frame / 12) % 2;
      rect(335, 11, 13, 8, '#e63946');
      rect(335, 13 + wave, 11, 3, '#ffd166');

      // 3. Winding Dashed Mountain Trail
      const drawTrail = (col: string, width: number, dash: number[]) => {
        c.beginPath();
        c.moveTo(CAMP_POINTS[0][0], CAMP_POINTS[0][1]);
        for (let i = 1; i < CAMP_POINTS.length; i++) {
          const [x, y] = CAMP_POINTS[i];
          const [px, py] = CAMP_POINTS[i - 1];
          const cx = (px + x) / 2;
          const cy = (py + y) / 2 + (i % 2 === 0 ? -9 : 9);
          c.quadraticCurveTo(cx, cy, x, y);
        }
        c.strokeStyle = col;
        c.lineWidth = width;
        c.setLineDash(dash);
        c.stroke();
        c.setLineDash([]);
      };

      drawTrail('#6d4c3d', 8, []);
      drawTrail('#f6e4ba', 5.5, []);
      drawTrail('#8c5e3c', 1.6, [3, 3]);

      // 4. Pixel-Art Climber Sprite on Active Camp (with Red Scarf!)
      const [hx, hy] = CAMP_POINTS[activePhaseId] || CAMP_POINTS[0];
      const bob = Math.floor(frame / 20) % 2;
      const ox = hx - 6;
      const oy = hy - 32 + bob;
      const sprite = [
        '...kkkkk....',
        '..krrrrrk...',
        '..kyyyyyk...',
        '.kkykkykkk..',
        '..kkyyykk...',
        'rrrrbbbbk...',
        'rr..bbbbg...',
        '....bbbbg...',
        '....kk.kk...',
        '...aa...aa..',
      ];
      const pal: Record<string, string> = {
        k: '#142e32',
        r: '#e63946', // Red scarf & cap!
        y: '#ffd6a5',
        b: '#1d7874',
        g: '#d4a373', // Backpack
        a: '#4a2c2a',
      };
      sprite.forEach((row, rIdx) => {
        [...row].forEach((ch, cIdx) => {
          if (pal[ch]) {
            rect(ox + cIdx * 1.4, oy + rIdx * 1.5, 1.6, 1.6, pal[ch]);
          }
        });
      });

      frame++;
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [activePhaseId]);

  return (
    <div className="relative aspect-[400/225] w-full overflow-hidden rounded-2xl border-[3px] border-[#142e32] bg-[#7ec4cf] shadow-[0_6px_0_#142e32]">
      {/* Region Banner Tag */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg border-2 border-[#142e32] bg-[#142e32]/90 px-2.5 py-1 font-pixel text-[10px] tracking-wider text-[#ffcf56] shadow-sm">
        FATEHPUR → SUMMIT 2029
      </div>

      <canvas
        ref={canvasRef}
        width={400}
        height={225}
        className="block h-full w-full"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Clickable Numbered RPG Camp Medallions */}
      <div className="absolute inset-0">
        {CAMP_POINTS.map(([x, y], idx) => {
          const isSelected = selectedPhaseId === idx;
          const isActive = activePhaseId === idx;
          const isDone = completedPhaseIds.includes(idx);
          const phase = PHASES[idx];

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectNode(idx);
              }}
              style={{
                left: `${(x / 400) * 100}%`,
                top: `${(y / 225) * 100}%`,
              }}
              title={`${phase.code}: ${phase.title}`}
              aria-label={`Camp ${idx + 1}: ${phase.title}`}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-[3px] border-[#142e32] font-pixel text-xs font-bold transition-transform hover:scale-110 active:scale-95 ${
                isSelected
                  ? 'z-20 scale-110 bg-[#ffcf56] text-[#142e32] ring-4 ring-white shadow-[0_4px_0_#142e32]'
                  : isDone
                  ? 'z-10 bg-[#a6e22e] text-[#142e32] shadow-[0_3px_0_#142e32]'
                  : isActive
                  ? 'z-10 bg-[#0b6b58] text-white shadow-[0_3px_0_#142e32]'
                  : 'z-10 bg-[#fffdf7] text-[#142e32] shadow-[0_3px_0_#142e32]'
              }`}
            >
              {isDone ? '★' : idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
