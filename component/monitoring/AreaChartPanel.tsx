interface AreaChartPanelProps {
  title: string;
  data: number[];
  minimumValue: number;
  maximumValue: number;
  yAxisLabels: number[];
  xAxisLabels: string[];
  strokeColor: string;
  fillColor: string;
}

interface Point {
  x: number;
  y: number;
}

export default function AreaChartPanel({
  title,
  data,
  minimumValue,
  maximumValue,
  yAxisLabels,
  xAxisLabels,
  strokeColor,
  fillColor,
}: AreaChartPanelProps) {
  const width = 1000;
  const height = 240;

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

  const linePath = points
    .map((point, index) => {
      return `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`;
    })
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${
          points[points.length - 1].x
        } ${paddingTop + chartHeight} L ${
          points[0].x
        } ${paddingTop + chartHeight} Z`
      : "";

  const gradientId = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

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
          <defs>
            <linearGradient
              id={gradientId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={fillColor}
                stopOpacity="0.55"
              />

              <stop
                offset="100%"
                stopColor={fillColor}
                stopOpacity="0.03"
              />
            </linearGradient>
          </defs>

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

          {areaPath && (
            <path
              d={areaPath}
              fill={`url(#${gradientId})`}
            />
          )}

          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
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