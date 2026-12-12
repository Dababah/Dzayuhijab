"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import * as VANTA from "vanta";

// Vanta.js NET effect with brand colors
const initVanta = () => {
  const root = document.getElementById("vanta-hero");
  if (!root) return null;

  const vantaInstance = VANTA.NET({
    el: root,
    mouseControls: false,
    touchControls: false,
    gyroControls: false,
    // Brand colors (b700 = #3f4b6b, b300 = #b5b6db)
    color: 0x3f4b6b,
    backgroundColor: 0x181d31,
    points: 5,
    maxDistance: 15,
    spacing: 10,
    showPoints: true,
    pointShowDistance: 20,
  });

  return vantaInstance;
};

export function VantaEffect() {
  const vantaRef = useRef<VANTA.VANTA | null>(null);

  useEffect(() => {
    vantaRef.current = initVanta();
    return () => {
      vantaRef.current?.destroy();
      vantaRef.current = null;
    };
  }, []);

  return (
    <div
      id="vanta-hero"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: -1,
        display: "block",
      }}
    />
  );
}
