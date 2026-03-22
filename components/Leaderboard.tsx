import { Car } from "./TrackMap";

export default function Leaderboard({
  cars,
  fastestSectors,
}: {
  cars: Car[];
  fastestSectors?: { [key: number]: number };
}) {
  return (
    <div className="w-full">
      <h2 className="text-xl font-bold mb-4 text-cyan-300">Live Standings</h2>

      {cars.length === 0 ? (
        <div className="text-sm text-slate-400 text-center py-4">
          Waiting for data...
        </div>
      ) : (
        <div className="space-y-2">
          {cars.map((car, i) => {
            const isFastestInSector =
              fastestSectors &&
              fastestSectors[car.sector] ===
                car.sectorTimes[
                  `sector${car.sector}` as keyof typeof car.sectorTimes
                ];

            return (
              <div
                key={car.id}
                className={`flex justify-between items-center p-3 rounded-lg transition-all duration-300 border ${
                  isFastestInSector
                    ? "bg-gradient-to-r from-purple-900/40 to-purple-900/20 border-purple-500/40 shadow-lg shadow-purple-500/20"
                    : "bg-slate-800/50 border-cyan-500/20 hover:border-cyan-500/40"
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="font-bold text-cyan-400 w-6 text-center">
                    {i + 1}
                  </div>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: car.color }}
                  ></div>
                  <div className="flex-1">
                    <div className="font-semibold text-white">{car.name}</div>
                    <div className="text-xs text-slate-400">{car.team}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div className="text-sm text-slate-300">
                    <div className="text-cyan-400 font-mono">
                      L{car.lap}
                    </div>
                    <div className="text-xs text-slate-500">Lap</div>
                  </div>

                  <div className="text-sm text-slate-300">
                    <div className="font-mono">
                      {(car.speed * 100).toFixed(0)}
                    </div>
                    <div className="text-xs text-slate-500">km/h</div>
                  </div>

                  <div
                    className={`text-sm font-bold px-2 py-1 rounded transition-all ${
                      isFastestInSector
                        ? "bg-purple-500/50 text-purple-200 shadow-lg shadow-purple-500/30"
                        : "bg-slate-700/50 text-cyan-300"
                    }`}
                  >
                    {isFastestInSector && <span className="mr-1">🔥</span>}
                    S{car.sector}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}