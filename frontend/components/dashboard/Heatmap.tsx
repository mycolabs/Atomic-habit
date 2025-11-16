"use client";

interface HeatmapProps {
  data: Array<{ date: string; count: number }>;
}

/**
 * Vibrant GitHub-style heatmap component
 * Shows last 90 days with colorful gradient
 */
export default function Heatmap({ data }: HeatmapProps) {
  // Group data into weeks (7 days per row)
  const weeks: Array<Array<{ date: string; count: number }>> = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  const getColorClass = (count: number): string => {
    if (count === 0) return "bg-gray-200";
    if (count === 1) return "bg-gradient-to-br from-blue-300 to-cyan-300";
    if (count === 2) return "bg-gradient-to-br from-green-400 to-emerald-400";
    if (count === 3) return "bg-gradient-to-br from-yellow-400 to-orange-400";
    return "bg-gradient-to-br from-purple-500 to-pink-500";
  };

  return (
    <div className="bg-gradient-to-br from-white to-purple-50 rounded-2xl shadow-xl p-6 border-2 border-purple-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
        <h3 className="text-xl font-bold text-gray-800">Activity Heatmap</h3>
        <span className="text-sm text-gray-500">(Last 90 Days)</span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-1.5">
            {week.map((day, dayIndex) => {
              const date = new Date(day.date);
              const isToday = day.date === new Date().toISOString().split("T")[0];
              
              return (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`w-3.5 h-3.5 rounded-md transition-all hover:scale-125 ${getColorClass(day.count)} ${
                    isToday ? "ring-2 ring-purple-500 ring-offset-2 shadow-lg" : ""
                  }`}
                  title={`${date.toLocaleDateString()}: ${day.count} completion${day.count !== 1 ? "s" : ""}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-purple-100">
        <span className="text-xs font-medium text-gray-600">Less</span>
        <div className="flex gap-1.5">
          <div className="w-3.5 h-3.5 bg-gray-200 rounded-md" />
          <div className="w-3.5 h-3.5 bg-gradient-to-br from-blue-300 to-cyan-300 rounded-md" />
          <div className="w-3.5 h-3.5 bg-gradient-to-br from-green-400 to-emerald-400 rounded-md" />
          <div className="w-3.5 h-3.5 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-md" />
          <div className="w-3.5 h-3.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-md" />
        </div>
        <span className="text-xs font-medium text-gray-600">More</span>
      </div>
    </div>
  );
}

