"use client";

import { useEffect, useState, useMemo } from "react";

export type Car = {
  id: number;
  progress: number;
  baseSpeed: number;
  speed: number;
  color: string;
  lap: number;
  name: string;
  team: string;
  sector: 1 | 2 | 3; // Fixed type syntax
};

const DRS_START = 30;
const DRS_END = 60;

export default function TrackMap({
  onUpdate,
}: {
  onUpdate?: (cars: Car[]) => void;
}) {
  const [cars, setCars] = useState<Car[]>([
    { id: 1, progress: 0, baseSpeed: 0.18, speed: 0.18, color: "#ff1801", lap: 1, name: "Verstappen", team: "Red Bull", sector: 1 },
    { id: 2, progress: 10, baseSpeed: 0.15, speed: 0.15, color: "#00d2be", lap: 1, name: "Hamilton", team: "Mercedes", sector: 1 },
    { id: 3, progress: 25, baseSpeed: 0.13, speed: 0.13, color: "#ffd700", lap: 1, name: "Leclerc", team: "Ferrari", sector: 1 },
    { id: 4, progress: 40, baseSpeed: 0.12, speed: 0.12, color: "#ffffff", lap: 1, name: "Norris", team: "McLaren", sector: 2 },
  ]);

  const path = `
    M 300 100
    L 500 100
    C 600 100, 650 200, 650 300
    L 650 400
    C 650 500, 550 550, 450 550
    L 300 550
    C 200 550, 150 500, 150 400
    L 150 300
    C 150 200, 200 100, 300 100
    Z
  `;

  useEffect(() => {
    const interval = setInterval(() => {
      setCars((prev) => {
        const updated = prev.map((car) => {
          let newSpeed = car.baseSpeed;
          if (car.progress > DRS_START && car.progress < DRS_END) {
            newSpeed += 0.05;
          }

          let newProgress = car.progress + newSpeed;
          let newLap = car.lap;

          if (newProgress > 100) {
            newProgress -= 100;
            newLap += 1;
          }

          // Sector logic integrated inside the loop
          let sector: 1 | 2 | 3 = 1;
          if (newProgress > 66) sector = 3;
          else if (newProgress > 33) sector = 2;

          return {
            ...car,
            speed: newSpeed,
            progress: newProgress,
            lap: newLap,
            sector,
          };
        });

        return [...updated].sort((a, b) => {
          if (b.lap === a.lap) return b.progress - a.progress;
          return b.lap - a.lap;
        });
      });
    }, 30);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    onUpdate?.(cars);
  }, [cars, onUpdate]);

  return (
    <div className="w-full h-screen bg-black flex items-center justify-center">
      <svg width="800" height="600" viewBox="0 0 800 600">
        <path d={path} stroke="#00ffff" strokeWidth="20" fill="none" opacity="0.05" />
        <path d={path} stroke="#444" strokeWidth="10" fill="none" strokeLinecap="round" />
        
        {cars.map((car) => (
          <CarIcon key={car.id} car={car} path={path} />
        ))}
      </svg>
    </div>
  );
}

// Optimized Car Component (Removed trail for performance, but added position calculation)
function CarIcon({ car, path }: { car: Car; path: string }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  // Create path element once to measure
  const pathElement = useMemo(() => {
    if (typeof document === "undefined") return null;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", path);
    return p;
  }, [path]);

  useEffect(() => {
    if (pathElement) {
      const length = pathElement.getTotalLength();
      const point = pathElement.getPointAtLength((car.progress / 100) * length);
      setPos({ x: point.x, y: point.y });
    }
  }, [car.progress, pathElement]);

  return (
    <g>
      <circle cx={pos.x} cy={pos.y} r="8" fill={car.color} className="transition-all duration-30 ease-linear" />
      <text x={pos.x + 10} y={pos.y - 10} fill="white" fontSize="12" fontWeight="bold">
        {car.name}
      </text>
    </g>
  );
}
