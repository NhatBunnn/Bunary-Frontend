import { useEffect, useRef } from "react";
import { getCharacterConfig } from "../config/characters";

function drawHouseBackground(ctx, W, H, isHibernating) {
  // Wall
  ctx.fillStyle = isHibernating ? "#d8cbb8" : "#f5e6cf";
  ctx.fillRect(0, 0, W, Math.floor(H * 0.68));

  // Wall wainscoting / trim
  ctx.fillStyle = isHibernating ? "#bfa98e" : "#e3c59e";
  ctx.fillRect(0, Math.floor(H * 0.56), W, Math.floor(H * 0.12));
  ctx.fillStyle = "#b88b5a";
  ctx.fillRect(0, Math.floor(H * 0.67), W, 3);

  // Wooden floor
  const floorY = Math.floor(H * 0.69);
  ctx.fillStyle = isHibernating ? "#9c7551" : "#c59262";
  ctx.fillRect(0, floorY, W, H - floorY);

  // Floor plank lines
  ctx.fillStyle = "rgba(92, 56, 26, 0.22)";
  for (let y = floorY + 14; y < H; y += 16) {
    ctx.fillRect(0, y, W, 1);
  }

  // Window on the left
  const winX = 22;
  const winY = 16;
  const winW = 66;
  const winH = 54;
  ctx.fillStyle = "#8c5d37";
  ctx.fillRect(winX - 3, winY - 3, winW + 6, winH + 6);
  ctx.fillStyle = isHibernating ? "#1e293b" : "#bae6fd";
  ctx.fillRect(winX, winY, winW, winH);
  if (isHibernating) {
    // Stars/moon at night when hibernating
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(winX + 46, winY + 10, 6, 6);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(winX + 14, winY + 16, 2, 2);
    ctx.fillRect(winX + 26, winY + 32, 2, 2);
  } else {
    // Sunbeams & clouds
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(winX + 10, winY + 14, 18, 6);
    ctx.fillRect(winX + 14, winY + 11, 10, 4);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(winX + 46, winY + 10, 10, 10);
  }
  // Window mullions
  ctx.fillStyle = "#8c5d37";
  ctx.fillRect(winX + Math.floor(winW / 2) - 1, winY, 3, winH);
  ctx.fillRect(winX, winY + Math.floor(winH / 2) - 1, winW, 3);

  // Bookshelf / plant on the right
  ctx.fillStyle = "#9a663b";
  ctx.fillRect(W - 64, 34, 42, 6);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(W - 58, 22, 7, 12);
  ctx.fillStyle = "#3b82f6";
  ctx.fillRect(W - 49, 20, 7, 14);
  ctx.fillStyle = "#10b981";
  ctx.fillRect(W - 40, 24, 7, 10);

  // Cozy rug in the center
  ctx.fillStyle = isHibernating ? "#9f6464" : "#f87171";
  ctx.beginPath();
  ctx.ellipse(W / 2, H - 22, 74, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isHibernating ? "#cbb59d" : "#fef3c7";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawStatusOverlay(ctx, cx, cy, state, tick, munchTimer, foodKey) {
  if (munchTimer > 0) {
    // Food icon bouncing in front of capybara
    const bob = tick % 12 < 6 ? 0 : -3;
    const fx = cx + 28;
    const fy = cy + 64 + bob;
    if (foodKey === "grass") {
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(fx, fy, 12, 8);
      ctx.fillStyle = "#15803d";
      ctx.fillRect(fx + 2, fy - 4, 3, 5);
      ctx.fillRect(fx + 7, fy - 5, 3, 6);
    } else if (foodKey === "watermelon") {
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(fx, fy + 4, 16, 6);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(fx + 2, fy - 2, 12, 6);
    } else {
      // yuzu
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(fx, fy, 12, 12);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(fx + 4, fy - 4, 4, 4);
    }
    return;
  }

  if (state === "HIBERNATING") {
    const floatOffset = (tick % 60) * 0.25;
    ctx.font = "bold 11px Silkscreen, monospace";
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText("Z", cx + 68, cy + 20 - floatOffset);
    ctx.font = "bold 9px Silkscreen, monospace";
    ctx.fillText("z", cx + 78, cy + 12 - floatOffset * 0.8);
    ctx.font = "bold 8px Silkscreen, monospace";
    ctx.fillText("z", cx + 86, cy + 6 - floatOffset * 0.6);
    return;
  }

  if (state === "HUNGRY" || state === "PECKISH") {
    const bounce = Math.sin(tick * 0.12) * 2.5;
    const bx = cx + 66;
    const by = cy + 6 + bounce;
    // Speech bubble
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx, by, 26, 20);
    ctx.strokeStyle = state === "HUNGRY" ? "#ef4444" : "#f59e0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 26, 20);
    // Tiny drumstick / food icon inside bubble
    ctx.fillStyle = state === "HUNGRY" ? "#ef4444" : "#f59e0b";
    ctx.fillRect(bx + 7, by + 6, 8, 8);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(bx + 15, by + 8, 5, 4);
  }
}

function drawParticles(ctx, particles, W, H) {
  for (const pt of particles) {
    const x = Math.round(pt.xNorm * W);
    const y = Math.round(pt.yNorm * H);
    if (pt.type === "heart") {
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(x + 1, y, 2, 1);
      ctx.fillRect(x + 4, y, 2, 1);
      ctx.fillRect(x, y + 1, 7, 2);
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(x + 1, y + 3, 5, 1);
      ctx.fillRect(x + 3, y + 4, 1, 1);
    } else {
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(x + 2, y, 2, 6);
      ctx.fillRect(x, y + 2, 6, 2);
    }
  }
}

function GameHabitatCanvas({
  characterKey = "capybara",
  petState = "FULL",
  burstSignal = 0,
  burstType = "heart",
  lastFoodKey = "yuzu",
  className,
}) {
  const canvasRef = useRef(null);
  const spriteImgRef = useRef(null);
  const stateRef = useRef({
    petState,
    munchTimer: 0,
    lastFoodKey,
    xNorm: 0.5,
    dir: 1,
    moveMode: "walk",
    modeTimer: 120,
    particles: [],
  });

  const charConfig = getCharacterConfig(characterKey);

  useEffect(() => {
    stateRef.current.petState = petState;
  }, [petState]);

  useEffect(() => {
    stateRef.current.lastFoodKey = lastFoodKey;
  }, [lastFoodKey]);

  useEffect(() => {
    if (!burstSignal) return;
    const s = stateRef.current;
    if (burstType === "feed") {
      s.munchTimer = 95;
    }
    const count = burstType === "feed" ? 7 : 5;
    for (let i = 0; i < count; i++) {
      s.particles.push({
        type: burstType === "feed" && i % 2 === 0 ? "sparkle" : "heart",
        xNorm: s.xNorm + (Math.random() * 0.14 - 0.07),
        yNorm: 0.42 + (Math.random() * 0.08 - 0.04),
        vy: -0.0045 - Math.random() * 0.003,
        life: 52 + Math.random() * 18,
      });
    }
  }, [burstSignal, burstType]);

  useEffect(() => {
    const img = new Image();
    img.src = charConfig.spriteSheet;
    img.onload = () => {
      spriteImgRef.current = img;
    };
    return () => {
      spriteImgRef.current = null;
    };
  }, [charConfig.spriteSheet]);

  useEffect(() => {
    let rafId = 0;
    let tick = 0;
    let lastFrameTime = performance.now();
    let frameIndex = 0;

    const animate = (now) => {
      tick++;
      const s = stateRef.current;
      const animKey = s.munchTimer > 0 ? "EAT" : s.petState;
      const anim = charConfig.animations[animKey] || charConfig.animations.FULL;

      const frameDuration = 1000 / (anim.fps || 6);
      if (now - lastFrameTime >= frameDuration) {
        frameIndex = (frameIndex + 1) % anim.frames;
        lastFrameTime = now;
      }

      if (s.munchTimer > 0) s.munchTimer--;

      const canMove = s.petState !== "HIBERNATING" && s.munchTimer === 0;
      if (canMove) {
        s.modeTimer--;
        if (s.modeTimer <= 0) {
          if (s.moveMode === "walk") {
            s.moveMode = "idle";
            s.modeTimer = 80 + Math.floor(Math.random() * 90);
          } else {
            s.moveMode = "walk";
            s.modeTimer = 100 + Math.floor(Math.random() * 110);
            if (Math.random() < 0.45) {
              s.dir *= -1;
            }
          }
        }

        if (s.moveMode === "walk") {
          const speed = s.petState === "HUNGRY" || s.petState === "PECKISH" ? 0.0011 : 0.0018;
          s.xNorm += speed * s.dir;
          if (s.xNorm >= 0.82) {
            s.xNorm = 0.82;
            s.dir = -1;
          } else if (s.xNorm <= 0.18) {
            s.xNorm = 0.18;
            s.dir = 1;
          }
        }
      }

      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.yNorm += pt.vy;
        pt.life--;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        const W = canvas.width;
        const H = canvas.height;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, W, H);

        const isHibernating = s.petState === "HIBERNATING";
        drawHouseBackground(ctx, W, H, isHibernating);

        const drawSize = 96;
        const cx = Math.round(s.xNorm * W - drawSize / 2);
        const isWalking = canMove && s.moveMode === "walk";
        const walkBob = isWalking ? Math.round(Math.abs(Math.sin(tick * 0.22)) * 2.5) : 0;
        const cy = H - drawSize - 14 - walkBob;

        const img = spriteImgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
          const sx = frameIndex * charConfig.frameWidth;
          const sy = anim.row * charConfig.frameHeight;

          ctx.save();
          if (isHibernating) {
            ctx.filter = "brightness(0.8) saturate(0.75)";
          }
          if (s.dir === -1) {
            ctx.translate(cx + drawSize, cy);
            ctx.scale(-1, 1);
            ctx.drawImage(
              img,
              sx,
              sy,
              charConfig.frameWidth,
              charConfig.frameHeight,
              0,
              0,
              drawSize,
              drawSize
            );
          } else {
            ctx.drawImage(
              img,
              sx,
              sy,
              charConfig.frameWidth,
              charConfig.frameHeight,
              cx,
              cy,
              drawSize,
              drawSize
            );
          }
          ctx.restore();
        }

        drawStatusOverlay(ctx, cx, cy, s.petState, tick, s.munchTimer, s.lastFoodKey);
        drawParticles(ctx, s.particles, W, H);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [charConfig]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      width={340}
      height={156}
    />
  );
}

export default GameHabitatCanvas;
