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
  sector: 1 | 2 | 3;
  sectorTimes: { sector1: number; sector2: number; sector3: number };
  currentSectorStart: number;
};

const DRS_START = 30;
const DRS_END = 60;

export default function TrackMap({
  onUpdate,
}: {
  onUpdate?: (cars: Car[], fastestSectors: { [key: number]: number }) => void;
}) {
  const [cars, setCars] = useState<Car[]>([
    {
      id: 1,
      progress: 0,
      baseSpeed: 0.18,
      speed: 0.18,
      color: "#ff1801",
      lap: 1,
      name: "Verstappen",
      team: "Red Bull",
      sector: 1,
      sectorTimes: { sector1: 0, sector2: 0, sector3: 0 },
      currentSectorStart: 0,
    },
    {
      id: 2,
      progress: 10,
      baseSpeed: 0.15,
      speed: 0.15,
      color: "#00d2be",
      lap: 1,
      name: "Hamilton",
      team: "Mercedes",
      sector: 1,
      sectorTimes: { sector1: 0, sector2: 0, sector3: 0 },
      currentSectorStart: 0,
    },
    {
      id: 3,
      progress: 25,
      baseSpeed: 0.13,
      speed: 0.13,
      color: "#ffd700",
      lap: 1,
      name: "Leclerc",
      team: "Ferrari",
      sector: 1,
      sectorTimes: { sector1: 0, sector2: 0, sector3: 0 },
      currentSectorStart: 0,
    },
    {
      id: 4,
      progress: 40,
      baseSpeed: 0.12,
      speed: 0.12,
      color: "#ffffff",
      lap: 1,
      name: "Norris",
      team: "McLaren",
      sector: 2,
      sectorTimes: { sector1: 0, sector2: 0, sector3: 0 },
      currentSectorStart: 0,
    },
  ]);

  const [fastestSectors, setFastestSectors] = useState<{
    [key: number]: number;
  }>({ 1: Infinity, 2: Infinity, 3: Infinity });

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
          let newSectorTimes = { ...car.sectorTimes };
          let newCurrentSectorStart = car.currentSectorStart;

          // Detect sector change
          let newSector: 1 | 2 | 3 = 1;
          if (newProgress > 66.66) newSector = 3;
          else if (newProgress > 33.33) newSector = 2;

          // Calculate sector time when transitioning to next sector
          if (car.sector !== newSector) {
            const sectorKey = `sector${car.sector}` as keyof typeof newSectorTimes;
            const sectorTime = (newProgress - car.currentSectorStart) * 100; // Simplified time calculation
            newSectorTimes[sectorKey] = sectorTime;

            newCurrentSectorStart = newProgress;

            // Update fastest sector tracking
            setFastestSectors((prev) => ({
              ...prev,
              [car.sector]:
                sectorTime > 0
                  ? Math.min(prev[car.sector], sectorTime)
                  : prev[car.sector],
            }));
          }

          if (newProgress > 100) {
            newProgress -= 100;
            newLap += 1;
            newCurrentSectorStart = 0;
          }

          return {
            ...car,
            speed: newSpeed,
            progress: newProgress,
            lap: newLap,
            sector: newSector,
            sectorTimes: newSectorTimes,
            currentSectorStart: newCurrentSectorStart,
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
    onUpdate?.(cars, fastestSectors);
  }, [cars, fastestSectors, onUpdate]);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-black via-slate-900 to-black flex items-center justify-center relative overflow-hidden">
      {/* Background blur effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1)_0%,transparent_50%)]"></div>

      <div className="relative">
        <svg width="800" height="600" viewBox="0 0 800 600" className="drop-shadow-2xl">
          {/* Track background glow */}
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track layers */}
          <path
            d={path}
            stroke="#00ffff"
            strokeWidth="20"
            fill="none"
            opacity="0.08"
            filter="url(#glow)"
          />
          <path
            d={path}
            stroke="#0099cc"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path d={path} stroke="#00ccff" strokeWidth="2" fill="none" opacity="0.8" />

          {/* Sector markers */}
          <g opacity="0.3">
            <text
              x="500"
              y="85"
              fill="#ff00ff"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              S1
            </text>
            <text
              x="670"
              y="300"
              fill="#ff00ff"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              S2
            </text>
            <text
              x="300"
              y="570"
              fill="#ff00ff"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              S3
            </text>
          </g>

          {cars.map((car) => (
            <CarIcon
              key={car.id}
              car={car}
              path={path}
              isFastestInSector={
                fastestSectors[car.sector] ===
                car.sectorTimes[
                  `sector${car.sector}` as keyof typeof car.sectorTimes
                ]
              }
            />
          ))}
        </svg>

        {/* Speed display cards */}
        <div className="absolute top-4 right-4 space-y-2 max-w-xs">
          {cars.map((car, idx) => (
            <div
              key={car.id}
              className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-md border border-cyan-500/30 rounded-lg px-3 py-2 text-xs text-white shadow-lg hover:border-cyan-500/60 transition-all duration-300 hover:shadow-cyan-500/20 hover:shadow-lg"
              style={{
                animation: `slideIn 0.5s ease-out ${idx * 0.1}s backwards`,
              }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: car.color }}
                  ></div>
                  {car.name}
                </span>
                <span className="text-cyan-400">P{idx + 1}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="text-center">
                  <div className="text-cyan-300 font-mono text-sm">
                    {(car.speed * 100).toFixed(1)}
                  </div>
                  <div className="text-slate-400 text-xs">Speed</div>
                </div>
                <div className="text-center">
                  <div className="text-cyan-300 font-mono text-sm">L{car.lap}</div>
                  <div className="text-slate-400 text-xs">Lap</div>
                </div>
                <div className="text-center">
                  <div
                    className="text-cyan-300 font-mono text-sm"
                    style={{
                      color:
                        fastestSectors[car.sector] ===
                        car.sectorTimes[
                          `sector${car.sector}` as keyof typeof car.sectorTimes
                        ]
                          ? "#a855f7"
                          : "#06b6d4",
                    }}
                  >
                    S{car.sector}
                  </div>
                  <div className="text-slate-400 text-xs">Sector</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Fastest sector legend */}
        <div className="absolute bottom-4 left-4 bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-md border border-purple-500/30 rounded-lg px-4 py-3 text-xs text-white shadow-lg hover:border-purple-500/60 transition-all duration-300">
          <div className="font-bold text-purple-400 mb-2 flex items-center gap-2">
            <span>🔥</span>
            <span>Fastest Sectors</span>
          </div>
          <div className="space-y-1 text-slate-300">
            {Object.entries(fastestSectors).map(([sector, time]) => (
              <div
                key={sector}
                className="flex justify-between gap-4 items-center hover:text-purple-300 transition-colors"
              >
                <span>S{sector}</span>
                <span className="text-purple-300 font-mono">
                  {time === Infinity ? "--" : time.toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

// Enhanced Car Component with sector highlighting
function CarIcon({
  car,
  path,
  isFastestInSector,
}: {
  car: Car;
  path: string;
  isFastestInSector: boolean;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const pathElement = useMemo(() => {
    if (typeof document === "undefined") return null;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", path);
    return p;
  }, [path]);

  useEffect(() => {
    if (pathElement) {
      const length = pathElement.getTotalLength();
      const point = pathElement.getPointAtLength(
        (car.progress / 100) * length
      );
      setPos({ x: point.x, y: point.y });
    }
  }, [car.progress, pathElement]);

  return (
    <g>
      {/* Glow effect for fastest sector */}
      {isFastestInSector && (
        <>
          <circle
            cx={pos.x}
            cy={pos.y}
            r="16"
            fill="#a855f7"
            opacity="0.3"
            style={{ animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}
          />
          <circle
            cx={pos.x}
            cy={pos.y}
            r="12"
            fill="none"
            stroke="#a855f7"
            strokeWidth="2"
            opacity="0.6"
            style={{ animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}
          />
        </>
      )}
      {/* Main car circle */}
      <circle
        cx={pos.x}
        cy={pos.y}
        r="8"
        fill={car.color}
        className="transition-all duration-30 ease-linear drop-shadow-lg"
        filter={isFastestInSector ? "drop-shadow(0 0 12px #a855f7)" : undefined}
      />
      {/* Speed indicator ring */}
      <circle
        cx={pos.x}
        cy={pos.y}
        r="12"
        fill="none"
        stroke={car.color}
        strokeWidth="1"
        opacity="0.4"
        className="transition-all duration-30 ease-linear"
      />
      {/* Driver name with backdrop */}
      <rect
        x={pos.x + 8}
        y={pos.y - 18}
        width="60"
        height="16"
        rx="2"
        fill="rgba(0, 0, 0, 0.8)"
        className="transition-all duration-30 ease-linear"
        style={{ backdropFilter: "blur(4px)" }}
      />
      <text
        x={pos.x + 10}
        y={pos.y - 8}
        fill="white"
        fontSize="11"
        fontWeight="bold"
        className="transition-all duration-30 ease-linear"
      >
        {car.name}
      </text>
    </g>
  );
}