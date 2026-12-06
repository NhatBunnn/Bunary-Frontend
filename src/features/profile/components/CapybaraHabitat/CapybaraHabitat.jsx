import { useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import styles from "./CapybaraHabitat.module.css";

const c = classNames.bind(styles);

const PALETTE = {
  O: "#23140d",
  F: "#c68958",
  H: "#e2ad7d",
  S: "#9e653b",
  N: "#7a4b2b",
  E: "#d99f70",
  K: "#1a0e08",
  P: "#f472b6",
  Y: "#f97316",
  G: "#fbbf24",
  L: "#22c55e",
  R: "#ef4444",
  B: "#991b1b",
  W: "#ffffff",
  C: "#38bdf8",
};

const SPRITE_SIT = [
  "........OOO..OOO......",
  ".......OEEOOOOFFO.....",
  ".......OOOHHHHHFFO....",
  "......OHHHHHHHHHFFO...",
  ".....OFFHHFFFKFFNNNO..",
  ".....OFFHFFFFFFNNNNNO.",
  "....OFFHFFFFFFFNNONNO.",
  "....OFFHFFFFFFFNNNNNO.",
  "...OOFFHFFFFFFFFNNOO..",
  "..OFFFFHFFFFFFFFFFO...",
  "..OFFFFHFFFFFFFFFFO...",
  ".OFFFFFHFFFFFFFFFFO...",
  ".OFFFFFFFFFFFSFFFFO...",
  ".OFFFFFFFFFFSSFFFFO...",
  ".OSSSFFFFFFSSSFFSSO...",
  "..OOSSSOOOOSSSOSSOO...",
  "...OSSO...OSSO.OSSO...",
  "....OO.....OO...OO....",
];

const SPRITE_SIT_ZEN = [
  "........OOO..OOO......",
  ".......OEEOOOOFFO.....",
  ".......OOOHHHHHFFO....",
  "......OHHHHHHHHHFFO...",
  ".....OFFHHFFKKFFNNNO..",
  ".....OFFHFFFFFFNNNNNO.",
  "....OFFHFFFFFFFNNONNO.",
  "....OFFHFFFFFFFNNNNNO.",
  "...OOFFHFFFFFFFFNNOO..",
  "..OFFFFHFFFFFFFFFFO...",
  "..OFFFFHFFFFFFFFFFO...",
  ".OFFFFFHFFFFFFFFFFO...",
  ".OFFFFFFFFFFFSFFFFO...",
  ".OFFFFFFFFFFSSFFFFO...",
  ".OSSSFFFFFFSSSFFSSO...",
  "..OOSSSOOOOSSSOSSOO...",
  "...OSSO...OSSO.OSSO...",
  "....OO.....OO...OO....",
];

const SPRITE_WALK1 = [
  "..........OOO..OOO......",
  ".........OEEOOOOFFO.....",
  ".........OOOHHHHHFFO....",
  "........OHHHHHHHHHFFO...",
  ".......OFFHHFFFKFFNNNO..",
  "...OOOOOFFHFFFFFFNNNNNO.",
  "..OHHHHHHHFFFFFFFNNONNO.",
  ".OFFFFFFFFFFFFFFFNNNNNO.",
  ".OFFFFFFFFFFFFFFFFNNOO..",
  "OFFFFFFFFFFFFFFFFFO.....",
  "OFFFFFFFFFFFSFFFFFO.....",
  ".OSSSFFFFFFSSSFFSSO.....",
  "..OOSSSOOOOOSSSOSSO.....",
  "...OSSO......OSSO.......",
  "....OO........OO........",
];

const SPRITE_WALK2 = [
  "..........OOO..OOO......",
  ".........OEEOOOOFFO.....",
  ".........OOOHHHHHFFO....",
  "........OHHHHHHHHHFFO...",
  ".......OFFHHFFFKFFNNNO..",
  "...OOOOOFFHFFFFFFNNNNNO.",
  "..OHHHHHHHFFFFFFFNNONNO.",
  ".OFFFFFFFFFFFFFFFNNNNNO.",
  ".OFFFFFFFFFFFFFFFFNNOO..",
  "OFFFFFFFFFFFFFFFFFO.....",
  "OFFFFFFFFFFFSFFFFFO.....",
  ".OSSSFFFFFFSSSFFSSO.....",
  "..OOSSSOOOOOSSSOSSO.....",
  ".....OSSO..OSSO.........",
  "......OO....OO..........",
];

const SPRITE_SLEEP = [
  ".....OOOOOO.............",
  "...OOHHHHHHOOOOO........",
  "..OHHHHHHHHHHHFFOO......",
  ".OFFFFHHFFKKFFFFFNOO....",
  "OFFFFFFFFFFFFFFFNNNNO...",
  "OFFFFFFFFFFFFFFFNNONNO..",
  "OFFFFFFSSFFFFFFFNNNNNO..",
  ".OSSSSSSSFFFFFFSSNNNO...",
  "..OOOOOOOOOOOOOOOOOO....",
];

const SPRITE_YUZU = [
  "...OL..",
  "..OGYO.",
  ".OGGYYO",
  ".OYYYYO",
  ".OYYYYO",
  "..OOOO.",
];

const SPRITE_CROWN = [
  ".O...O...O.",
  "OGO.OGO.OGO",
  "OGGGGGGGGGO",
  "OGCGGGGCGGO",
  ".OOOOOOOOO.",
];

const SPRITE_FROG_HAT = [
  "..OOO....OOO..",
  ".OWKWO..OWKWO.",
  ".OLLLLOOLLLLLO",
  "OLLLLLLLLLLLLLO",
  ".OOOOOOOOOOOOO.",
];

const SPRITE_GLASSES = [
  ".OOOOOO.",
  "OKKKKOWO",
  ".OOOOOO.",
];

const SPRITE_SCARF = [
  ".OOOOOOOOO.",
  "ORRRRRRRRRO",
  ".OBBBRRRRO.",
  "....ORRO...",
  "....ORRO...",
  ".....OO....",
];

function drawMatrix(ctx, matrix, startX, startY, scale, flipX = false, extraBlush = false) {
  const h = matrix.length;
  const w = matrix[0].length;
  for (let r = 0; r < h; r++) {
    const row = matrix[r];
    for (let col = 0; col < w; col++) {
      const ch = row[col];
      if (ch === ".") continue;
      ctx.fillStyle = PALETTE[ch] || "#000";
      const drawCol = flipX ? w - 1 - col : col;
      ctx.fillRect(
        Math.round(startX + drawCol * scale),
        Math.round(startY + r * scale),
        scale,
        scale
      );
    }
  }
  if (extraBlush) {
    ctx.fillStyle = PALETTE.P;
    const bx = flipX ? w - 1 - 13 : 12;
    ctx.fillRect(
      Math.round(startX + bx * scale),
      Math.round(startY + 6 * scale),
      scale * 2,
      scale
    );
  }
}

function drawOutfits(ctx, cx, cy, scale, flip, isWalking, outfits) {
  const headOffset = isWalking ? (flip ? 2 : 16) : flip ? 10 : 12;
  const faceX = isWalking ? (flip ? 8 : 26) : flip ? 6 : 22;
  const neckX = isWalking ? (flip ? 12 : 18) : flip ? 8 : 14;

  if (outfits.neck === "scarf") {
    drawMatrix(ctx, SPRITE_SCARF, cx + neckX, cy + 16, scale, flip, false);
  }
  if (outfits.face === "glasses") {
    drawMatrix(ctx, SPRITE_GLASSES, cx + faceX, cy + 6, scale, flip, false);
  }
  if (outfits.head === "yuzu") {
    drawMatrix(ctx, SPRITE_YUZU, cx + headOffset + 4, cy - 11, scale, false, false);
  } else if (outfits.head === "crown") {
    drawMatrix(ctx, SPRITE_CROWN, cx + headOffset, cy - 9, scale, flip, false);
  } else if (outfits.head === "frog") {
    drawMatrix(ctx, SPRITE_FROG_HAT, cx + headOffset - 4, cy - 8, scale, flip, false);
  }
}

function drawHabitatFrame(canvas, state, t) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;

  const px = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  const groundY = Math.round(H * 0.56);

  // Sky
  px(0, 0, W, Math.round(groundY * 0.54), "#4a8ec2");
  px(0, Math.round(groundY * 0.54), W, groundY, "#7cc0e8");
  px(Math.round(W * 0.14), 16, 28, 8, "#ffffff");
  px(Math.round(W * 0.14) + 6, 12, 16, 4, "#ffffff");
  px(Math.round(W * 0.52), 22, 22, 6, "#e0f2fe");

  // Ground
  px(0, groundY, W, H - groundY, "#44823b");
  px(0, groundY, W, 4, "#62ab52");
  px(0, groundY - 1, W, 1, "#23140d");

  for (let i = 0; i < 8; i++) {
    const gx = (i * 48 + 18) % (W - 140);
    const gy = groundY + 16 + (i % 3) * 14;
    px(gx, gy, 4, 2, "#2d5926");
    px(gx + 2, gy - 2, 2, 2, "#73bf60");
  }

  // Fence
  const fenceY = groundY - 14;
  px(0, fenceY, W, 4, "#7c5333");
  px(0, fenceY - 1, W, 1, "#23140d");
  px(0, fenceY + 4, W, 1, "#23140d");
  for (let x = 8; x < W; x += 26) {
    px(x, fenceY - 8, 8, 22, "#23140d");
    px(x + 1, fenceY - 7, 6, 20, "#8c5d3a");
    px(x + 2, fenceY - 7, 2, 20, "#a6724b");
  }

  // Lantern
  if (state.hasLantern) {
    const lx = 50;
    px(lx, fenceY - 20, 4, 34, "#23140d");
    px(lx + 1, fenceY - 19, 2, 32, "#5c3b22");
    px(lx, fenceY - 20, 12, 3, "#23140d");
    px(lx + 7, fenceY - 17, 8, 10, "#23140d");
    px(lx + 8, fenceY - 16, 6, 8, "#ef4444");
    px(lx + 9, fenceY - 15, 4, 6, "#fde047");
  }

  // Onsen Tub on right
  const bx = W - 108;
  const by = groundY + 4;
  px(bx - 1, by - 4, 90, 42, "#23140d");
  px(bx, by - 3, 88, 6, "#9c673f");
  px(bx + 4, by + 2, 80, 14, "#38bdf8");
  const rip = Math.floor(t / 14) % 2;
  px(bx + 12 + rip * 4, by + 6, 14, 2, "#bae6fd");
  px(bx + 48 - rip * 3, by + 10, 12, 2, "#bae6fd");
  px(bx, by + 16, 88, 21, "#7c5130");
  px(bx, by + 22, 88, 2, "#4e311b");
  px(bx, by + 30, 88, 2, "#4e311b");

  for (let s = 0; s < 3; s++) {
    const sy = by - 8 - ((t * 0.4 + s * 13) % 24);
    const sx = bx + 18 + s * 24 + Math.sin(t * 0.08 + s) * 3;
    px(sx, sy, 4, 4, "rgba(255,255,255,0.45)");
  }

  // Capybara
  const scale = 2;
  if (state.mode === "bath") {
    const cx = bx + 14;
    const cy = by - 22 + Math.round(Math.sin(t * 0.08));
    drawMatrix(ctx, SPRITE_SIT_ZEN, cx, cy, scale, true, true);
    drawOutfits(ctx, cx, cy, scale, true, false, state.outfits);
    px(bx + 4, by + 10, 80, 6, "rgba(56, 189, 248, 0.78)");
    px(bx + 10, by + 12, 18, 2, "#bae6fd");
  } else if (state.mode === "sleep") {
    const cx = 60 + state.xNorm * (W - 210);
    const cy = groundY + 18;
    px(cx + 2, cy + 16, 42, 4, "rgba(0,0,0,0.22)");
    drawMatrix(ctx, SPRITE_SLEEP, cx, cy, scale, false, false);
    const zy = cy - 12 - (Math.floor(t / 10) % 12);
    ctx.fillStyle = "#23140d";
    ctx.font = "bold 10px Silkscreen, monospace";
    ctx.fillText("Z", cx + 38, zy);
    ctx.fillText("z", cx + 46, zy - 6);
  } else {
    const isSitting = state.munch > 0 || state.happy > 0;
    const sprite = isSitting
      ? state.happy > 0
        ? SPRITE_SIT_ZEN
        : SPRITE_SIT
      : Math.floor(t / 12) % 2 === 0
        ? SPRITE_WALK1
        : SPRITE_WALK2;
    const cx = 48 + state.xNorm * (W - 205);
    const cy = isSitting ? groundY + 2 : groundY + 6;

    px(cx + 4, groundY + 35, 38, 4, "rgba(0,0,0,0.24)");
    const flip = state.dir < 0;
    drawMatrix(ctx, sprite, cx, cy, scale, flip, state.happy > 0);
    drawOutfits(ctx, cx, cy, scale, flip, !isSitting, state.outfits);

    if (state.munch > 0) {
      const mx = flip ? cx - 12 : cx + 44;
      drawMatrix(
        ctx,
        SPRITE_YUZU,
        mx,
        cy + 18 + (t % 6 < 3 ? 0 : 2),
        scale,
        false,
        false
      );
    }
  }

  // Particles
  for (const pt of state.particles) {
    const pxX = pt.xNorm * W;
    const pxY = pt.yNorm * H;
    if (pt.type === "heart") {
      px(pxX + 1, pxY, 2, 1, "#f472b6");
      px(pxX + 4, pxY, 2, 1, "#f472b6");
      px(pxX, pxY + 1, 7, 2, "#f472b6");
      px(pxX + 1, pxY + 3, 5, 1, "#ec4899");
      px(pxX + 3, pxY + 4, 1, 1, "#ec4899");
    } else {
      px(pxX + 2, pxY, 2, 6, "#fbbf24");
      px(pxX, pxY + 2, 6, 2, "#fbbf24");
    }
  }
}

function CapybaraHabitat({ user }) {
  const canvasRef = useRef(null);
  const xp = user?.point ?? user?.xp ?? 0;
  const derivedLevel = user?.capybaraLevel ?? Math.max(1, Math.floor(xp / 400) + 1);
  const petName = user?.capybaraName || "Mochi";

  const [hearts, setHearts] = useState(() => user?.capybaraHearts ?? 24);
  const animStateRef = useRef({
    mode: "walk",
    hasLantern: derivedLevel >= 3,
    outfits: { head: "yuzu", face: null, neck: null },
    xNorm: 0.35,
    dir: 1,
    munch: 0,
    happy: 0,
    particles: [],
  });

  useEffect(() => {
    animStateRef.current.hasLantern = derivedLevel >= 3;
  }, [derivedLevel]);

  useEffect(() => {
    let rafId = 0;
    let tick = 0;

    const animate = () => {
      tick++;
      const s = animStateRef.current;

      if (s.mode === "walk" && s.munch === 0 && tick % 2 === 0) {
        s.xNorm += 0.0028 * s.dir;
        if (s.xNorm > 0.92) s.dir = -1;
        if (s.xNorm < 0.08) s.dir = 1;
      }
      if (s.munch > 0) s.munch--;
      if (s.happy > 0) s.happy--;

      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.yNorm += pt.vy;
        pt.life--;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      if (canvasRef.current) {
        drawHabitatFrame(canvasRef.current, s, tick);
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePet = () => {
    setHearts((prev) => prev + 1);
    const s = animStateRef.current;
    s.happy = 70;
    const baseX = s.mode === "bath" ? 0.72 : 0.18 + s.xNorm * 0.55;
    for (let i = 0; i < 5; i++) {
      s.particles.push({
        type: "heart",
        xNorm: baseX + (Math.random() * 0.08 - 0.04),
        yNorm: 0.45 + (Math.random() * 0.06 - 0.03),
        vy: -0.004 - Math.random() * 0.003,
        life: 52 + Math.random() * 18,
      });
    }
  };

  return (
    <div className={c("habitat-section")}>
      <div className={c("section-title")}>
        <span>🐾 Capybara Habitat</span>
        <span className={c("habitat-level-badge")}>
          Lv.{derivedLevel} • {petName}
        </span>
      </div>
      <div
        className={c("habitat-viewport")}
        onClick={handlePet}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handlePet();
          }
        }}
        title={`Click để xoa đầu ${petName}!`}
      >
        <canvas
          ref={canvasRef}
          className={c("habitat-canvas")}
          width={340}
          height={148}
        />
        <span className={c("habitat-overlay-tag")}>
          {petName.toUpperCase()} • CHILL
        </span>
        <span className={c("habitat-hearts-tag")}>💖 {hearts}</span>
      </div>
    </div>
  );
}

export default CapybaraHabitat;
