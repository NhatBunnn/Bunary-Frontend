import { useCallback, useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import DialogWrapper from "@/components/wrapper/DialogWrapper/DialogWrapper";
import Button from "@/components/Button/Button";
import { cropImageToFile } from "@/utils/imageProcessor";
import styles from "./ImageCropModal.module.css";

const c = classNames.bind(styles);

function ImageCropModal({
  isOpen,
  imageSrc,
  fileName = "avatar.webp",
  title = "Cắt ảnh đại diện",
  shape = "round",
  aspect = 1,
  outputWidth = 512,
  outputHeight = 512,
  onCancel,
  onComplete,
}) {
  const viewportWidth = shape === "round" ? 280 : 340;
  const viewportHeight = Math.round(viewportWidth / aspect);

  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    if (!isOpen || !imageSrc) return;
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImgSize({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
      });
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  const baseScale =
    imgSize.width && imgSize.height
      ? Math.max(viewportWidth / imgSize.width, viewportHeight / imgSize.height)
      : 1;
  const displayScale = baseScale * zoom;
  const dispW = imgSize.width * displayScale;
  const dispH = imgSize.height * displayScale;

  const clampOffset = useCallback(
    (nextX, nextY, currentZoom = zoom) => {
      if (!imgSize.width || !imgSize.height) return { x: 0, y: 0 };
      const scale = baseScale * currentZoom;
      const w = imgSize.width * scale;
      const h = imgSize.height * scale;
      const maxX = Math.max(0, (w - viewportWidth) / 2);
      const maxY = Math.max(0, (h - viewportHeight) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY)),
      };
    },
    [baseScale, imgSize.height, imgSize.width, viewportHeight, viewportWidth, zoom]
  );

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.origX + dx, dragRef.current.origY + dy));
  };

  const handlePointerUp = (e) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  const handleZoomChange = (nextZoom) => {
    const clampedZoom = Math.min(3, Math.max(1, Number(nextZoom)));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handleApply = async () => {
    if (!imageSrc || !imgSize.width || processing) return;
    setProcessing(true);
    try {
      const cropLeftInDisp = (dispW - viewportWidth) / 2 - offset.x;
      const cropTopInDisp = (dispH - viewportHeight) / 2 - offset.y;

      const cropRect = {
        x: Math.max(0, cropLeftInDisp / displayScale),
        y: Math.max(0, cropTopInDisp / displayScale),
        width: Math.min(imgSize.width, viewportWidth / displayScale),
        height: Math.min(imgSize.height, viewportHeight / displayScale),
      };

      const result = await cropImageToFile(imageSrc, cropRect, {
        outputWidth,
        outputHeight,
        quality: 0.92,
        fileName,
      });
      onComplete?.(result);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      contentStyle={{ maxWidth: "440px", width: "92vw", borderRadius: "18px", overflow: "hidden" }}
    >
      <div className={c("cropModalBody")}>
        <p className={c("hint")}>Kéo ảnh để căn chỉnh và dùng thanh trượt để phóng to/thu nhỏ</p>

        <div
          className={c("stage")}
          style={{ width: viewportWidth, height: viewportHeight }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {imageSrc && imgSize.width > 0 && (
            <img
              src={imageSrc}
              alt="Crop target"
              draggable={false}
              className={c("cropImage")}
              style={{
                width: `${dispW}px`,
                height: `${dispH}px`,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
          )}
          <div className={c("maskOverlay", { round: shape === "round" })} />
        </div>

        <div className={c("controlsRow")}>
          <button
            type="button"
            className={c("iconBtn")}
            onClick={() => handleZoomChange(zoom - 0.15)}
            title="Thu nhỏ"
          >
            <ZoomOut size={16} />
          </button>

          <input
            type="range"
            min="1"
            max="3"
            step="0.02"
            value={zoom}
            onChange={(e) => handleZoomChange(e.target.value)}
            className={c("zoomSlider")}
            aria-label="Zoom"
          />

          <button
            type="button"
            className={c("iconBtn")}
            onClick={() => handleZoomChange(zoom + 0.15)}
            title="Phóng to"
          >
            <ZoomIn size={16} />
          </button>

          <button
            type="button"
            className={c("iconBtn")}
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            title="Đặt lại"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <div className={c("actions")}>
          <Button label="Hủy" onClick={onCancel} className={c("cancelBtn")} disabled={processing} />
          <Button
            label={processing ? "Đang cắt..." : "Áp dụng"}
            onClick={handleApply}
            primary
            disabled={processing}
            className={c("applyBtn")}
          />
        </div>
      </div>
    </DialogWrapper>
  );
}

export default ImageCropModal;
