import { Card, CardContent } from '@/components/ui/card';
import { Clock, Ruler, Timer, Droplets } from 'lucide-react';
import { formatNumber, formatNumberHighPrecision } from '@/core/physics';

interface MainIndicatorsProps {
  currentTime: number;
  currentHeight: number;
  estimatedTotalTime: number;
  isComplete: boolean;
  currentVolume?: number;
  drainedVolume?: number;
  darkMode?: boolean;
}

export function MainIndicators({
  currentTime,
  currentHeight,
  estimatedTotalTime,
  isComplete,
  currentVolume = 0,
  drainedVolume = 0,
  darkMode = false,
}: MainIndicatorsProps) {
  const cardClass = darkMode 
    ? 'bg-gray-800 border-gray-700' 
    : 'bg-white border-gray-200';
  
  const textClass = darkMode ? 'text-gray-100' : 'text-gray-800';
  const labelClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const mutedClass = darkMode ? 'text-gray-500' : 'text-gray-500';

  return (
    <Card className={cardClass}>
      <CardContent className="p-3">
        <div className="space-y-2">
          {/* Tiempo actual */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className={`text-xs ${labelClass}`}>Tiempo actual:</span>
            </div>
            <span className={`text-sm font-semibold ${textClass}`}>
              {formatNumber(currentTime, 2)} <span className={`text-xs font-normal ${mutedClass}`}>s</span>
            </span>
          </div>

          {/* Altura actual */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ruler className="w-4 h-4 text-emerald-500" />
              <span className={`text-xs ${labelClass}`}>Altura actual:</span>
            </div>
            <span className={`text-sm font-semibold font-mono ${textClass}`}>
              {formatNumberHighPrecision(currentHeight)} <span className={`text-xs font-normal ${mutedClass}`}>m</span>
            </span>
          </div>

          {/* Volumen actual */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span className={`text-xs ${labelClass}`}>Volumen actual:</span>
            </div>
            <span className={`text-sm font-semibold ${textClass}`}>
              {formatNumber(currentVolume, 1)} <span className={`text-xs font-normal ${mutedClass}`}>L</span>
            </span>
          </div>

          {/* Volumen drenado */}
          {drainedVolume > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-amber-500" />
                <span className={`text-xs ${labelClass}`}>Volumen drenado:</span>
              </div>
              <span className={`text-sm font-semibold ${textClass}`}>
                {formatNumber(drainedVolume, 1)} <span className={`text-xs font-normal ${mutedClass}`}>L</span>
              </span>
            </div>
          )}

          {/* Tiempo estimado */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-gray-500" />
              <span className={`text-xs ${labelClass}`}>Tiempo estimado:</span>
            </div>
            <span className={`text-sm font-semibold ${textClass}`}>
              {isComplete ? formatNumber(currentTime, 2) : formatNumber(estimatedTotalTime, 2)} 
              <span className={`text-xs font-normal ${mutedClass}`}> s</span>
            </span>
          </div>
        </div>

        {/* Mensaje de completado */}
        {isComplete && (
          <div className={`mt-2 p-2 rounded text-center ${
            darkMode 
              ? 'bg-green-900/30 border border-green-700' 
              : 'bg-green-50 border border-green-200'
          }`}>
            <p className={`text-xs font-medium ${darkMode ? 'text-green-400' : 'text-green-700'}`}>
              ¡Vaciado completo!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default MainIndicators;
