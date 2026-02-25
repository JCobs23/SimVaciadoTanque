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
} from 'recharts';

interface HeightChartProps {
  data: { time: number; height: number }[];
  maxHeight: number;
  estimatedTotalTime: number;
  currentTime?: number;
  showPoints?: boolean;
  pointDensity?: number;
  darkMode?: boolean;
}

interface ChartDataPoint {
  time: number;
  height: number;
}

// Tooltip personalizado con información completa
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: ChartDataPoint }>;
  label?: number;
  darkMode?: boolean;
}

function CustomTooltip({ active, payload, darkMode = false }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const height = data.height;
    const time = data.time;
    
    // Calcular valores derivados
    const heightCm = height * 100;
    
    return (
      <div className={`p-3 rounded-lg shadow-lg border text-sm ${
        darkMode 
          ? 'bg-gray-800 border-gray-700 text-white' 
          : 'bg-white border-gray-200 text-gray-800'
      }`}>
        <p className={`font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          t = {time?.toFixed(2)} s
        </p>
        <div className="space-y-1">
          <p className="text-emerald-500">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Altura:</span>{' '}
            <span className="font-semibold">{height.toFixed(5)} m</span>
          </p>
          <p className="text-emerald-500">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Altura:</span>{' '}
            <span className="font-semibold">{heightCm.toFixed(2)} cm</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
}

export function HeightChart({ 
  data, 
  maxHeight,
  estimatedTotalTime,
  currentTime = 0,
  showPoints = true,
  pointDensity = 20,
  darkMode = false
}: HeightChartProps) {
  // Preparar datos para la gráfica con control de densidad
  const chartData: ChartDataPoint[] = useMemo(() => {
    let points: ChartDataPoint[] = data.map(d => ({
      time: d.time,
      height: d.height,
    }));
    
    // Agregar punto inicial si no existe
    if (points.length === 0 || points[0].time > 0) {
      points.unshift({ time: 0, height: maxHeight });
    }
    
    // Aplicar control de densidad de puntos
    if (showPoints && points.length > pointDensity) {
      const step = Math.ceil(points.length / pointDensity);
      points = points.filter((_, index) => index % step === 0 || index === points.length - 1);
    }
    
    return points;
  }, [data, maxHeight, showPoints, pointDensity]);

  // ESCALADO DINÁMICO: Calcular dominio del eje X basado en datos reales
  const xDomain = useMemo(() => {
    // Usar el tiempo estimado de vaciado como máximo del eje X
    return [0, estimatedTotalTime];
  }, [estimatedTotalTime]);

  // ESCALADO DINÁMICO: Dominio del eje Y basado en altura máxima real
  const yDomain = useMemo(() => {
    return [0, maxHeight];
  }, [maxHeight]);

  // Colores según modo
  const gridColor = darkMode ? '#374151' : '#e5e5e5';
  const axisColor = darkMode ? '#9ca3af' : '#666666';
  const lineColor = '#0ea5e9';

  return (
    <div className="w-full h-full flex flex-col">
      <h3 className={`text-xs font-medium mb-1 text-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        Altura vs Tiempo
      </h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 2, right: 10, left: 0, bottom: 15 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={gridColor}
              opacity={0.5}
            />
            <XAxis
              dataKey="time"
              type="number"
              domain={xDomain as [number, number]}
              tickFormatter={(value) => `${value.toFixed(0)}`}
              stroke={axisColor}
              fontSize={9}
              tickMargin={5}
              label={{
                value: 'Tiempo (s)',
                position: 'insideBottom',
                offset: -10,
                style: { 
                  textAnchor: 'middle', 
                  fontSize: 9, 
                  fill: axisColor 
                }
              }}
            />
            <YAxis
              domain={yDomain as [number, number]}
              tickFormatter={(value) => `${value.toFixed(2)}`}
              stroke={axisColor}
              fontSize={9}
              width={45}
              label={{
                value: 'Altura (m)',
                angle: -90,
                position: 'insideLeft',
                style: { 
                  textAnchor: 'middle', 
                  fontSize: 9, 
                  fill: axisColor 
                }
              }}
            />
            <Tooltip 
              content={<CustomTooltip darkMode={darkMode} />}
              cursor={{ 
                stroke: darkMode ? '#6b7280' : '#9ca3af', 
                strokeWidth: 1, 
                strokeDasharray: '4 4' 
              }}
            />
            
            {/* Línea de tiempo actual */}
            {currentTime > 0 && (
              <ReferenceLine
                x={currentTime}
                stroke={darkMode ? '#fbbf24' : '#f59e0b'}
                strokeDasharray="5 5"
                strokeWidth={1.5}
              />
            )}
            
            <Line
              type="monotone"
              dataKey="height"
              stroke={lineColor}
              strokeWidth={2}
              dot={showPoints ? { 
                r: 3, 
                fill: lineColor, 
                strokeWidth: 0 
              } : false}
              activeDot={{ 
                r: 5, 
                fill: lineColor,
                stroke: darkMode ? '#1f2937' : '#ffffff',
                strokeWidth: 2
              }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default HeightChart;
