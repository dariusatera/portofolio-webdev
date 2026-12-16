import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, RotateCw, X } from 'lucide-react';
import {
  clampCropPan,
  getCropDisplayScale,
  loadImageElement,
  renderCroppedImage,
  type CropPan,
  type CropRotation,
} from '../utils/imageCrop';

interface ImageCropDialogProps {
  sourceUrl: string;
  aspectRatio: number;
  title: string;
  hint: string;
  zoomLabel: string;
  rotateLabel: string;
  resetLabel: string;
  applyLabel: string;
  cancelLabel: string;
  errorLabel: string;
  onApply: (dataUrl: string) => void;
  onCancel: () => void;
}

export function ImageCropDialog({
  sourceUrl,
  aspectRatio,
  title,
  hint,
  zoomLabel,
  rotateLabel,
  resetLabel,
  applyLabel,
  cancelLabel,
  errorLabel,
  onApply,
  onCancel,
}: ImageCropDialogProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [rotation, setRotation] = useState<CropRotation>(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<CropPan>({ x: 0, y: 0 });
  const [stageWidth, setStageWidth] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const frameWidth = stageWidth;
  const frameHeight = stageWidth > 0 ? stageWidth / aspectRatio : 0;

  useEffect(() => {
    let active = true;
    setDimensions(null);
    setRotation(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setError(null);
    loadImageElement(sourceUrl)
      .then((image) => {
        if (active) {
          setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
        }
      })
      .catch(() => {
        if (active) {
          setError(errorLabel);
        }
      });
    return () => {
      active = false;
    };
  }, [sourceUrl, errorLabel]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) {
      return;
    }
    const measure = () => setStageWidth(node.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onCancel]);

  useEffect(() => {
    if (!dimensions || frameWidth <= 0 || frameHeight <= 0) {
      return;
    }
    const geometry = {
      sourceWidth: dimensions.width,
      sourceHeight: dimensions.height,
      frameWidth,
      frameHeight,
      rotation,
      zoom,
    };
    setPan((prev) => {
      const next = clampCropPan(geometry, prev);
      return next.x === prev.x && next.y === prev.y ? prev : next;
    });
  }, [dimensions, frameWidth, frameHeight, rotation, zoom]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dimensions) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !dimensions || frameWidth <= 0) {
      return;
    }
    const next = clampCropPan(
      {
        sourceWidth: dimensions.width,
        sourceHeight: dimensions.height,
        frameWidth,
        frameHeight,
        rotation,
        zoom,
      },
      {
        x: drag.panX + (event.clientX - drag.startX),
        y: drag.panY + (event.clientY - drag.startY),
      }
    );
    setPan(next);
  };

  const endDrag = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleRotate = () => {
    setRotation((prev) => (((prev + 90) % 360) as CropRotation));
    setPan({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setRotation(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleApply = async () => {
    if (!dimensions || frameWidth <= 0) {
      return;
    }
    setIsBusy(true);
    setError(null);
    try {
      const dataUrl = await renderCroppedImage(
        sourceUrl,
        {
          sourceWidth: dimensions.width,
          sourceHeight: dimensions.height,
          frameWidth,
          frameHeight,
          rotation,
          zoom,
        },
        pan
      );
      onApply(dataUrl);
    } catch {
      setError(errorLabel);
      setIsBusy(false);
    }
  };

  const displayScale =
    dimensions && frameWidth > 0
      ? getCropDisplayScale({
          sourceWidth: dimensions.width,
          sourceHeight: dimensions.height,
          frameWidth,
          frameHeight,
          rotation,
          zoom,
        })
      : 0;

  return (
    <div
      className="crop-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="crop-dialog hud-bracket-frame">
        <div className="crop-head">
          <span className="mono meta-quiet">CROP EDITOR // 16:10</span>
          <h2 className="crop-title">{title}</h2>
          <p className="crop-hint">{hint}</p>
        </div>

        <div
          ref={stageRef}
          className={`crop-stage ${isDragging ? 'is-dragging' : ''}`}
          style={{ aspectRatio: String(aspectRatio) }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {dimensions ? (
            <img
              src={sourceUrl}
              alt={title}
              draggable={false}
              className="crop-stage-image"
              style={{
                width: `${dimensions.width * displayScale}px`,
                height: `${dimensions.height * displayScale}px`,
                transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg)`,
              }}
            />
          ) : (
            <span className="mono meta-quiet">…</span>
          )}
          <span className="crop-grid" aria-hidden="true" />
        </div>

        <div className="crop-controls">
          <div className="crop-zoom-row">
            <label className="mono form-label" htmlFor="crop-zoom-range">
              {zoomLabel}
            </label>
            <input
              id="crop-zoom-range"
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              className="crop-range"
              onChange={(event) => setZoom(Number(event.target.value))}
            />
            <span className="mono meta-quiet tabular">{zoom.toFixed(1)}x</span>
          </div>

          <div className="crop-tools">
            <button type="button" className="btn-outline" onClick={handleRotate}>
              <RotateCw size={14} aria-hidden="true" />
              <span>{rotateLabel}</span>
            </button>
            <button type="button" className="btn-outline" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{resetLabel}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="form-error-banner" role="alert">
            {error}
          </div>
        )}

        <div className="crop-actions">
          <button type="button" className="btn-outline" onClick={onCancel}>
            <X size={15} aria-hidden="true" />
            <span>{cancelLabel}</span>
          </button>
          <button
            type="button"
            className="btn-solid"
            disabled={!dimensions || isBusy}
            onClick={handleApply}
          >
            <Check size={15} aria-hidden="true" />
            <span>{applyLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
