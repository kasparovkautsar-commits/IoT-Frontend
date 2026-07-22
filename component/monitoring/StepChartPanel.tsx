interface StepChartPanelProps {
  title: string;
  data: number[];
  minimumValue: number;
  maximumValue: number;
  yAxisLabels: number[];
  xAxisLabels: string[];
  strokeColor: string;
}

interface Point {
  x: number;
  y: number;
}

export default function StepChartPanel({
  title,
  data,
  minimumValue,
  maximumValue,
  yAxisLabels,
  xAxisLabels,
  strokeColor,
}: StepChartPanelProps) {
  const width = 1000;
  const height = 210;

  const paddingLeft = 48;
  const paddingRight = 18;
  const paddingTop = 20;
  const paddingBottom = 34;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const valueRange = maximumValue - minimumValue || 1;

  const points: Point[] = data.map((value, index) => {
    const x =
      paddingLeft +
      (index / Math.max(data.length - 1, 1)) * chartWidth;

    const normalizedValue = (value - minimumValue) / valueRange;

    const y =
      paddingTop +
      chartHeight -
      Math.min(Math.max(normalizedValue, 0), 1) * chartHeight;

    return { x, y };
  });

  let stepPath = "";

  if (points.length > 0) {
    stepPath = `M ${points[0].x} ${points[0].y}`;

    for (let index = 1; index < points.length; index += 1) {
      stepPath += ` H ${points[index].x} V ${points[index].y}`;
    }
  }

  return (
    <article className="overflow-hidden rounded-xl border border-slate-700/70 bg-[#111a2d] p-4 shadow-lg shadow-black/10">
      <div className="mb-2 flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: strokeColor }}
        />

        <h2 className="text-xs font-semibold tracking-widest text-slate-300">
          {title.toUpperCase()}
        </h2>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={title}
        >
          {yAxisLabels.map((label, index) => {
            const y =
              paddingTop +
              (index /
                Math.max(yAxisLabels.length - 1, 1)) *
                chartHeight;

            return (
              <g key={`${label}-${index}`}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="#243149"
                  strokeWidth="1"
                />

                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {xAxisLabels.map((label, index) => {
            const x =
              paddingLeft +
              (index /
                Math.max(xAxisLabels.length - 1, 1)) *
                chartWidth;

            return (
              <g key={`${label}-${index}`}>
                <line
                  x1={x}
                  y1={paddingTop}
                  x2={x}
                  y2={paddingTop + chartHeight}
                  stroke="#1e293b"
                  strokeWidth="1"
                />

                <text
                  x={x}
                  y={height - 9}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {stepPath && (
            <path
              d={stepPath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>
    </article>
  );
}