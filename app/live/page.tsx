"use client";

import { useState, useRef } from "react";
import TrackMap, { Car } from "@/components/TrackMap";
import Leaderboard from "@/components/Leaderboard";

export default function Live() {
  const [cars, setCars] = useState<Car[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  
  // ✅ useRef instead of state (NO re-render loop)
  const prevOrderRef = useRef<number[]>([]);

  const currentLap = cars[0]?.lap || 1;

  const handleUpdate = (updatedCars: Car[]) => {
    const newOrder = updatedCars.map((c) => c.id);
    const prevOrder = prevOrderRef.current;

    if (prevOrder.length) {
      newOrder.forEach((id, index) => {
        if (prevOrder[index] !== id) {
          const overtaker = updatedCars[index];
          const overtaken = updatedCars.find(
            (c) => c.id === prevOrder[index]
          );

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
  };

  return (
    <div className="h-screen flex flex-col bg-black text-white">

      {/* TOP BAR */}
      <div className="flex justify-between items-center px-6 py-3 bg-[#111827] border-b border-gray-700">
        <div className="text-lg font-bold">
          Monaco Grand Prix
        </div>

        <div className="text-sm">
          Lap {currentLap} / 5
        </div>

        <div className="text-sm text-gray-400">
          LIVE
        </div>
      </div>

      {/* MAIN */}
      <div className="flex flex-1">
        
        {/* TRACK */}
        <div className="w-2/3">
          <TrackMap onUpdate={handleUpdate} />
        </div>

        {/* RIGHT PANEL */}
        <div className="w-1/3 bg-[#111827] p-4 flex flex-col gap-4">
          
          <Leaderboard cars={cars} />

          {/* EVENT FEED */}
          <div>
            <h2 className="text-lg font-bold mb-2">Race Events</h2>

            {events.length === 0 && (
              <div className="text-sm text-gray-400">
                Waiting for action...
              </div>
            )}

            {events.map((event, i) => (
              <div
                key={i}
                className="bg-[#1f2937] p-2 mb-2 rounded text-sm"
              >
                {event}
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}