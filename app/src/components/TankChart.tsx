import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Dot,
} from 'recharts';
import type { SimulationData } from '@/hooks/useTankSimulation';

interface TankChartProps {
  data: SimulationData[];
  currentTime: number;
  currentValue: number;
  xAxisKey: 'time';
  yAxisKey: 'height' | 'volume';
  yAxisLabel: string;
  yAxisUnit: string;
  color: string;
  fillColor: string;
  maxY?: number;
  maxX?: number;
  showPoints: boolean;
  pointDensity: number;
  darkMode?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: SimulationData;
  }>;
  label?: number;
  yAxisKey: 'height' | 'volume';
  yAxisUnit: string;
}

function CustomTooltip({ active, payload, label, yAxisKey, yAxisUnit }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  
  const data = payload[0].payload;
  
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
      <p className="font-semibold text-gray-900 dark:text-white mb-2">
        t = {label?.toFixed(2)} s
      </p>
      <div className="space-y-1 text-sm">
        <p className="text-blue-600 dark:text-blue-400">
          <span className="font-medium">Altura:</span> {data.height.toFixed(4)} m
        </p>
        <p className="text-emerald-600 dark:text-emerald-400">
          <span className="font-medium">Volumen:</span> {data.volume.toFixed(2)} L
        </p>
        <p className="text-amber-600 dark:text-amber-400">
          <span className="font-medium">Caudal:</span> {data.flowRate.toFixed(4)} L/s
        </p>
        <p className="text-purple-600 dark:text-purple-400">
          <span className="font-medium">{yAxisKey === 'height' ? 'Altura' : 'Volumen'}:</span>{' '}
          {yAxisKey === 'height' ? data.height.toFixed(4) : data.volume.toFixed(2)} {yAxisUnit}
        </p>
      </div>
    </div>
  );
}

// Punto personalizado más pequeño
function CustomDot(props: {
  cx?: number;
  cy?: number;
  stroke?: string;
  fill?: string;
}) {
  const { cx, cy, stroke, fill } = props;
  if (cx == null || cy == null) return null;
  
  return (
    <Dot
      cx={cx}
      cy={cy}
      r={3}
      stroke={stroke}
      fill={fill}
      strokeWidth={1}
    />
  );
}

export function TankChart({
  data,
  currentTime,
  currentValue,
  yAxisKey,
  yAxisLabel,
  yAxisUnit,
  color,
  fillColor,
  maxY,
  maxX,
  showPoints,
  darkMode = false,
}: TankChartProps) {
  // Calcular dominios dinámicos
  const { xDomain, yDomain } = useMemo(() => {
    if (data.length === 0) {
      return { xDomain: [0, maxX || 100] as [number, number], yDomain: [0, maxY || 1] as [number, number] };
    }
    
    const maxTime = maxX || Math.max(...data.map(d => d.time), currentTime);
    const maxValue = maxY || Math.max(...data.map(d => d[yAxisKey]), currentValue);
    const minValue = Math.min(...data.map(d => d[yAxisKey]), currentValue);
    
    // Añadir margen al eje Y
    const yRange = maxValue - minValue;
    const yPadding = yRange * 0.1 || maxValue * 0.05;
    
    return {
      xDomain: [0, maxTime * 1.05] as [number, number],
      yDomain: [Math.max(0, minValue - yPadding), maxValue + yPadding] as [number, number],
    };
  }, [data, currentTime, currentValue, yAxisKey, maxX, maxY]);
  
  // Filtrar puntos para mostrar según densidad
  const filteredData = useMemo(() => {
    if (!showPoints || data.length <= 1) return data;
    
    // Siempre incluir el primer y último punto
    if (data.length <= 2) return data;
    
    return data;
  }, [data, showPoints]);
  
  const textColor = darkMode ? '#e5e7eb' : '#374151';
  const gridColor = darkMode ? '#374151' : '#e5e7eb';
  
  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={filteredData}
          margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
        >
          <defs>
            <linearGradient id={`gradient-${yAxisKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={fillColor} stopOpacity={0.3} />
              <stop offset="95%" stopColor={fillColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke={gridColor}
            opacity={0.5}
          />
          
          <XAxis
            dataKey="time"
            type="number"
            domain={xDomain}
            tickFormatter={(value) => `${value.toFixed(0)}s`}
            stroke={textColor}
            tick={{ fill: textColor, fontSize: 12 }}
            label={{
              value: 'Tiempo (s)',
              position: 'insideBottom',
              offset: -5,
              fill: textColor,
              fontSize: 12,
            }}
          />
          
          <YAxis
            domain={yDomain}
            tickFormatter={(value) => value.toFixed(yAxisKey === 'height' ? 2 : 0)}
            stroke={textColor}
            tick={{ fill: textColor, fontSize: 12 }}
            label={{
              value: `${yAxisLabel} (${yAxisUnit})`,
              angle: -90,
              position: 'insideLeft',
              fill: textColor,
              fontSize: 12,
            }}
          />
          
          <Tooltip
            content={<CustomTooltip yAxisKey={yAxisKey} yAxisUnit={yAxisUnit} />}
            cursor={{ stroke: darkMode ? '#6b7280' : '#9ca3af', strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          
          {/* Línea de tiempo actual */}
          {currentTime > 0 && (
            <ReferenceLine
              x={currentTime}
              stroke={darkMode ? '#fbbf24' : '#f59e0b'}
              strokeDasharray="5 5"
              strokeWidth={2}
            />
          )}
          
          <Line
            type="monotone"
            dataKey={yAxisKey}
            stroke={color}
            strokeWidth={2.5}
            dot={showPoints ? <CustomDot stroke={color} fill={fillColor} /> : false}
            activeDot={{ r: 5, stroke: color, strokeWidth: 2, fill: fillColor }}
            isAnimationActive={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
