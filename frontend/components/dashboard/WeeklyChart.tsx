"use client";

interface WeeklyChartProps {
  data: Array<{ day: string; count: number; date: string }>;
}

/**
 * Vibrant bar chart component for weekly progress
 * Uses colorful gradients inspired by modern app design
 */
export default function WeeklyChart({ data }: WeeklyChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const getBarGradient = (count: number, isToday: boolean) => {
    if (isToday) {
      return "bg-gradient-to-t from-purple-600 via-pink-500 to-orange-400";
    }
    if (count === 0) {
      return "bg-gray-200";
    }
    if (count === 1) {
      return "bg-gradient-to-t from-blue-400 to-cyan-300";
    }
    if (count === 2) {
      return "bg-gradient-to-t from-green-500 to-emerald-400";
    }
    return "bg-gradient-to-t from-purple-600 via-pink-500 to-orange-400";
  };

  return (
    <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-xl p-6 border-2 border-blue-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
        <h3 className="text-xl font-bold text-gray-800">Weekly Progress</h3>
      </div>
      <div className="flex items-end justify-between gap-3 h-56">
        {data.map((item, index) => {
          const height = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          const isToday = item.date === new Date().toISOString().split("T")[0];
          
          return (
            <div key={index} className="flex-1 flex flex-col items-center group">
              <div className="w-full flex flex-col items-center justify-end h-full">
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 shadow-lg hover:shadow-xl ${getBarGradient(item.count, isToday)} ${
                    isToday ? "ring-4 ring-purple-300 ring-opacity-50" : ""
                  }`}
                  style={{ height: `${Math.max(height, 8)}%`, minHeight: "8px" }}
                  title={`${item.day}: ${item.count} completions`}
                />
              </div>
              <div className={`mt-3 text-xs font-bold ${isToday ? "text-purple-600" : "text-gray-600"}`}>
                {item.day}
              </div>
              <div className={`text-sm font-bold mt-1 ${item.count > 0 ? "text-blue-600" : "text-gray-400"}`}>
                {item.count}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

