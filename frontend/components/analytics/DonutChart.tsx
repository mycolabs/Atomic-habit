"use client";

interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  total: number;
}

/**
 * Donut chart using CSS conic-gradient
 * Shows completion ratio per habit/category
 */
export default function DonutChart({ data, total }: DonutChartProps) {
  if (!data.length || total === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200 flex items-center justify-center h-full">
        <p className="text-gray-500 text-sm">No completion data yet</p>
      </div>
    );
  }

  let cumulative = 0;
  const gradientParts = data.map((slice) => {
    const start = (cumulative / total) * 100;
    cumulative += slice.value;
    const end = (cumulative / total) * 100;
    return `${slice.color} ${start}% ${end}%`;
  });

  const gradient = `conic-gradient(${gradientParts.join(", ")})`;

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200 flex flex-col md:flex-row gap-6">
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-40 h-40 md:w-56 md:h-56">
          <div
            className="w-full h-full rounded-full shadow-lg"
            style={{ backgroundImage: gradient }}
          />
          <div className="absolute inset-6 md:inset-9 bg-white rounded-full flex flex-col items-center justify-center">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-2xl font-bold text-gray-800">{total}</p>
            <p className="text-xs text-gray-500 mt-1">completions</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Completion by Habit
        </h3>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {data.map((slice) => {
            const percentage = total > 0 ? Math.round((slice.value / total) * 100) : 0;
            return (
              <div
                key={slice.label}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-xs font-medium text-gray-700 line-clamp-1">
                    {slice.label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{slice.value}</span>
                  <span className="text-xs font-semibold text-gray-700">
                    {percentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


