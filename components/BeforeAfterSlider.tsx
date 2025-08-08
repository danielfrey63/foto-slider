"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type LoadedImage = {
  url: string;
  name: string;
  width: number;
  height: number;
};

export default function BeforeAfterSlider() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [before, setBefore] = useState<LoadedImage | null>(null);
  const [after, setAfter] = useState<LoadedImage | null>(null);
  const [pos, setPos] = useState(50); // percentage [0..100]
  const [dragging, setDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (before) URL.revokeObjectURL(before.url);
      if (after) URL.revokeObjectURL(after.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFilesSelected = useCallback((files: FileList | null, target: "before" | "after") => {
    if (!files || !files[0]) return;
    const file = files[0];
    if (!file.type.startsWith("image/")) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const loaded: LoadedImage = { url, name: file.name, width: img.naturalWidth, height: img.naturalHeight };
      if (target === "before") setBefore(loaded); else setAfter(loaded);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add("dragover");
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove("dragover");
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLLabelElement>, target: "before" | "after") => {
    e.preventDefault();
    e.currentTarget.classList.remove("dragover");
    onFilesSelected(e.dataTransfer.files, target);
  }, [onFilesSelected]);

  const handlePointer = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    const pct = (x / rect.width) * 100;
    setPos(pct);
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    handlePointer(e.clientX);
  }, [handlePointer]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    handlePointer(e.clientX);
  }, [dragging, handlePointer]);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  }, []);

  const canCompare = useMemo(() => before && after, [before, after]);

  const keyboardNudge = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") setPos((p: number) => Math.max(0, p - 2));
    if (e.key === "ArrowRight") setPos((p: number) => Math.min(100, p + 2));
    if (e.key.toLowerCase() === "f") toggleFullscreen();
  }, []);

  // Fullscreen controls
  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  return (
    <div>
      <section className="panel" style={{ padding: 16, marginBottom: 16 }}>
        <div className="grid">
          <label
            className="dropzone panel"
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={(e) => onDrop(e, "before")}
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onFilesSelected(e.currentTarget.files, "before")}
            />
            <div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Vorher (links)</div>
              <div>Bild hierher ziehen oder klicken, um auszuwählen</div>
              {before && (
                <div className="hint">{before.name} — {before.width}×{before.height}</div>
              )}
            </div>
          </label>

          <label
            className="dropzone panel"
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={(e) => onDrop(e, "after")}
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onFilesSelected(e.currentTarget.files, "after")}
            />
            <div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Nachher (rechts)</div>
              <div>Bild hierher ziehen oder klicken, um auszuwählen</div>
              {after && (
                <div className="hint">{after.name} — {after.width}×{after.height}</div>
              )}
            </div>
          </label>
        </div>
      </section>

      <section className="panel">
        <div className="panelHeader subtitle">
          <span>Vergleich</span>
          <button
            type="button"
            className="iconButton"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? "Vollbild verlassen (F)" : "Vollbild (F)"}
            title={isFullscreen ? "Vollbild verlassen (F)" : "Vollbild (F)"}
          >
            {isFullscreen ? (
              <img src="/icons/fullscreen-exit.svg" alt="Vollbild verlassen" draggable={false} />
            ) : (
              <img src="/icons/fullscreen-enter.svg" alt="Vollbild" draggable={false} />
            )}
          </button>
        </div>
        <div
          ref={containerRef}
          className="comparison"
          aria-label="Vorher-Nachher Vergleich"
        >
          {before && <img alt="Vorher" src={before.url} draggable={false} />}

          {/* AFTER image overlays BEFORE, visibility controlled via clip-path */}
          {after && (
            <img
              alt="Nachher"
              src={after.url}
              draggable={false}
              style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            />
          )}

          {/* Vertical handle */}
          <div
            className="handle"
            style={{ left: `calc(${pos}% - 1px)` }}
          />
          <div
            className="handleGrip"
            style={{ left: `${pos}%` }}
          />

          {/* Invisible hit area for dragging */}
          <div
            role="slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            aria-label="Vergleichsregler"
            tabIndex={0}
            className="sliderHitArea"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onKeyDown={keyboardNudge}
          />
        </div>
        {!canCompare && (
          <div className="hint">Bitte lade zwei Bilder, um den Vergleich zu aktivieren.</div>
        )}
      </section>
    </div>
  );
}
