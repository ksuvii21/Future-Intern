"use client";

import React, { useRef, useEffect } from "react";

export default function Squares() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const mouse = { x: 0, y: 0 };
    // Only redraw when the cursor actually moves between frames
    let pointerMoved = false;
    let width = 0;
    let height = 0;
    let isVisible = true;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      // Cap DPR so huge 4K/retina screens don't blow up the canvas buffer
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      width = parent.offsetWidth;
      height = parent.offsetHeight;

      // SET REAL CANVAS RESOLUTION
      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pointerMoved = true; // force a redraw after resize
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      pointerMoved = true;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Stop drawing when the background is off-screen (e.g. scrolled far down/up)
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) pointerMoved = true;
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    const squareSize = 35; // For premium hero use

    let animationFrameId;
    function draw() {
      animationFrameId = requestAnimationFrame(draw);

      // Skip all the heavy canvas work unless something changed
      if (!isVisible || !pointerMoved) return;
      pointerMoved = false;

      ctx.clearRect(0, 0, width, height);

      for (let x = 0; x < width; x += squareSize) {
        for (let y = 0; y < height; y += squareSize) {

          const dx = mouse.x - x;
          const dy = mouse.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const opacity = Math.max(0.1, 1 - dist / 200);

          ctx.strokeStyle = `rgba(59,130,246,${opacity * 0.5})`;
          ctx.strokeRect(x, y, squareSize, squareSize);
        }
      }
    }

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      observer.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
      }}
    />
  );
}
