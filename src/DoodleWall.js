// DoodleWall.jsx
import React, { useRef, useState, useEffect } from "react";
import stickynote1 from "./assets/stickynotes/stickynote1.png";
import stickynote2 from "./assets/stickynotes/stickynote2.png";
import stickynote3 from "./assets/stickynotes/stickynote3.png";
import stickynote4 from "./assets/stickynotes/stickynote4.png";

const stickyNotes = [stickynote1, stickynote2, stickynote3, stickynote4];
const STORAGE_KEY = "mm_doodles_v1";

export default function DoodleWall() {
  // ✅ Load once, before first render
  const [notes, setNotes] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [ctx, setCtx] = useState(null);

  // ✅ Save every time notes change (with guard)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (e) {
      console.warn("Saving doodles failed (quota?):", e);
      // Optional: drop the oldest and try again
      if (notes.length > 0) {
        try {
          const trimmed = notes.slice(1);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
          // reflect the trim in state so next changes keep working
          // (comment out if you don't want auto-trim)
          // setNotes(trimmed);
        } catch {}
      }
    }
  }, [notes]);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const c = canvas.getContext("2d");
    c.beginPath();
    c.moveTo(
      (e.clientX || e.touches?.[0]?.clientX) - rect.left,
      (e.clientY || e.touches?.[0]?.clientY) - rect.top
    );
    setCtx(c);
    setDrawing(true);
  };

  const draw = (e) => {
    if (!drawing || !ctx) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!drawing) return;
    setDrawing(false);
    ctx?.closePath();
  };

  const addNote = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // ✅ Use JPEG to reduce localStorage size (much smaller than PNG)
    const img = canvas.toDataURL("image/jpeg", 0.8);
    const bg = stickyNotes[(Math.random() * stickyNotes.length) | 0];

    setNotes((prev) => [
      ...prev,
      { id: Date.now(), img, bg, rot: (Math.random() - 0.5) * 6 }, // small random tilt (optional)
    ]);

    // clear canvas for next doodle
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="wall">
      <h1>🎨 Doodle Wall</h1>

      <canvas
        ref={canvasRef}
        width={300}
        height={300}
        style={{
          border: "2px dashed #aaa",
          background: "#fff8c2",
          cursor: "crosshair",
          touchAction: "none",
        }}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={(e) => { e.preventDefault(); startDrawing(e); }}
        onTouchMove={(e) => { e.preventDefault(); draw(e); }}
        onTouchEnd={(e) => { e.preventDefault(); stopDrawing(); }}
      />

      <div style={{ marginTop: 10 }}>
        <button onClick={addNote}>Post Note</button>
      </div>

      <div className="wall-grid">
        {notes.map((n) => (
          <div
            key={n.id}
            className="note"
            style={{
              backgroundImage: `url(${n.bg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              width: 180,
              height: 180,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
              boxShadow: "0 4px 10px rgba(0,0,0,.1)",
              transform: `rotate(${n.rot || 0}deg)`,
            }}
          >
            <img
              src={n.img}
              alt="user doodle"
              style={{ width: "80%", height: "80%", objectFit: "contain" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
