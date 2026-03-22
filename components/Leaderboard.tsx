import { Car } from "./TrackMap";

export default function Leaderboard({ cars }: { cars: Car[] }) {
  return (
    <div>
      <h2 className="text-xl mb-4 font-bold">Live Standings</h2>

      {cars.map((car, i) => (
        <div
          key={car.id}
          className="flex justify-between items-center bg-[#1f2937] p-3 mb-2 rounded"
        >
          <div>
            <div className="font-semibold">
              {i + 1}. {car.name}
            </div>
            <div className="text-xs text-gray-400">
              {car.team}
            </div>
          </div>

          <div className="text-right text-sm text-gray-400">
            <div>Lap {car.lap}</div>
            <div>S{car.sector}</div>
          </div>
        </div>
      ))}
    </div>
  );
}