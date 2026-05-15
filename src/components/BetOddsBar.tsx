interface Props { labelA: string; labelB: string; totalA: number; totalB: number; }

export default function BetOddsBar({ labelA, labelB, totalA, totalB }: Props) {
  const total = totalA + totalB;
  const pctA = total === 0 ? 50 : Math.round((totalA / total) * 100);
  const pctB = 100 - pctA;
  const oddsA = totalA === 0 ? "∞" : (total / totalA).toFixed(2);
  const oddsB = totalB === 0 ? "∞" : (total / totalB).toFixed(2);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-medium">
        <span className="text-blue-600">{labelA} ×{oddsA}</span>
        <span className="text-red-600">{labelB} ×{oddsB}</span>
      </div>
      <div className="flex h-4 rounded-full overflow-hidden text-xs">
        <div className="bg-blue-400 flex items-center justify-center text-white font-bold" style={{ width: `${pctA}%` }}>
          {pctA > 15 ? `${pctA}%` : ""}
        </div>
        <div className="bg-red-400 flex items-center justify-center text-white font-bold flex-1">
          {pctB > 15 ? `${pctB}%` : ""}
        </div>
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>{totalA.toLocaleString()} pt</span>
        <span>{totalB.toLocaleString()} pt</span>
      </div>
    </div>
  );
}