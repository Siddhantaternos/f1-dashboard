"use client";

import { useState, useRef } from "react";
import TrackMap, { Car } from "@/components/TrackMap";
import Leaderboard from "@/components/Leaderboard";

export default function Live() {
  const [cars, setCars] = useState<Car[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  const [fastestSectors, setFastestSectors] = useState<{
    [key: number]: number;
  }>({ 1: Infinity, 2: Infinity, 3: Infinity });

  // ✅ useRef instead of state (NO re-render loop)
  const prevOrderRef = useRef<number[]>([]);

  const currentLap = cars[0]?.lap || 1;

  const handleUpdate = (updatedCars: Car[], sectors: { [key: number]: number }) => {
    const newOrder = updatedCars.map((c) => c.id);
    const prevOrder = prevOrderRef.current;

    if (prevOrder.length) {
      newOrder.forEach((id, index) => {
        if (prevOrder[index] !== id) {
          const overtaker = updatedCars[index];
          const overtaken = updatedCars.find((c) => c.id === prevOrder[index]);

          if (overtaker && overtaken) {
            const msg = `${overtaker.name} overtook ${overtaken.name}`;
            setEvents((prev) => [msg, ...prev.slice(0, 4)]);
          }
        }
      });
    }

    // ✅ update ref (no re-render)
    prevOrderRef.current = newOrder;

    // ✅ only update cars if actually changed
    setCars(updatedCars);
    setFastestSectors(sectors);
  };

  return (
    <div className="h-screen flex flex-col bg-black text-white">
      {/* TOP BAR */}
      <div className="flex justify-between items-center px-6 py-3 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-cyan-500/20 backdrop-blur-sm">
        <div className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Monaco Grand Prix 2024
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm bg-slate-800/50 backdrop-blur px-3 py-1 rounded-full border border-cyan-500/30">
            Lap {currentLap} / 5
          </div>

          <div className="flex items-center gap-2 bg-red-500/20 backdrop-blur px-3 py-1 rounded-full border border-red-500/50">
            <span className="animate-pulse w-2 h-2 bg-red-500 rounded-full"></span>
            <span className="text-xs font-bold">LIVE</span>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex flex-1 overflow-hidden">
        {/* TRACK */}
        <div className="flex-1">
          <TrackMap onUpdate={handleUpdate} />
        </div>

        {/* RIGHT PANEL */}
        <div className="w-96 bg-gradient-to-b from-slate-900/90 to-slate-900/70 backdrop-blur-md border-l border-cyan-500/20 p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Leaderboard */}
          <div className="bg-slate-800/50 backdrop-blur border border-cyan-500/20 rounded-lg p-4 hover:border-cyan-500/40 transition-all duration-300">
            <Leaderboard cars={cars} fastestSectors={fastestSectors} />
          </div>

          {/* Fastest Sectors Summary */}
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 backdrop-blur border border-purple-500/20 rounded-lg p-4 hover:border-purple-500/40 transition-all duration-300">
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-purple-300">
              <span>🔥</span>
              <span>Sector Times</span>
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(fastestSectors).map(([sector, time]) => (
                <div
                  key={sector}
                  className="bg-slate-800/50 backdrop-blur p-3 rounded border border-purple-500/20 text-center hover:bg-slate-700/50 transition-all"
                >
                  <div className="text-xs text-purple-400 font-bold mb-1">
                    S{sector}
                  </div>
                  <div className="text-sm font-mono text-purple-300">
                    {time === Infinity ? "--" : time.toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EVENT FEED */}
          <div className="flex-1 bg-slate-800/50 backdrop-blur border border-cyan-500/20 rounded-lg p-4 overflow-y-auto">
            <h2 className="text-lg font-bold mb-3 text-cyan-300">Race Events</h2>

            {events.length === 0 && (
              <div className="text-sm text-slate-400 text-center py-8">
                <div className="animate-pulse">Waiting for action...</div>
              </div>
            )}

            <div className="space-y-2">
              {events.map((event, i) => (
                <div
                  key={i}
                  className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 backdrop-blur p-3 rounded border border-cyan-500/20 text-sm text-cyan-100 hover:border-cyan-500/40 transition-all duration-300 animate-in fade-in slide-in-from-top-2"
                >
                  ⚡ {event}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}