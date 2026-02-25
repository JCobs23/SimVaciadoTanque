import { Card, CardContent } from '@/components/ui/card';
import { Droplets } from 'lucide-react';
import { formatNumber } from '@/core/physics';

interface SystemInfoProps {
  tankArea: number;
  orificeArea: number;
  orificeDiameter: number;
  flowRate: number;
  darkMode?: boolean;
}

export function SystemInfo({
  tankArea,
  orificeArea,
  orificeDiameter,
  flowRate,
  darkMode = false,
}: SystemInfoProps) {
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
          {/* Área del tanque */}
          <div className="flex items-center justify-between">
            <span className={`text-xs ${labelClass}`}>Área del tanque (At):</span>
            <span className={`text-sm font-medium ${textClass}`}>
              {formatNumber(tankArea * 10000, 2)} <span className={`text-xs ${mutedClass}`}>cm²</span>
            </span>
          </div>

          {/* Área de la boquilla */}
          <div className="flex items-center justify-between">
            <span className={`text-xs ${labelClass}`}>Área de la boquilla (Ao):</span>
            <span className={`text-sm font-medium ${textClass}`}>
              {formatNumber(orificeArea * 1000000, 4)} <span className={`text-xs ${mutedClass}`}>mm²</span>
            </span>
          </div>

          {/* Diámetro de la boquilla */}
          <div className="flex items-center justify-between">
            <span className={`text-xs ${labelClass}`}>Diámetro de la boquilla:</span>
            <span className={`text-sm font-medium ${textClass}`}>
              {formatNumber(orificeDiameter * 100, 2)} <span className={`text-xs ${mutedClass}`}>cm</span>
            </span>
          </div>

          {/* Caudal instantáneo */}
          <div className={`flex items-center justify-between pt-1 border-t ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-indigo-500" />
              <span className={`text-xs ${labelClass}`}>Caudal Q(t):</span>
            </div>
            <span className={`text-sm font-semibold text-indigo-500`}>
              {formatNumber(flowRate * 1000, 3)} <span className={`text-xs font-normal ${mutedClass}`}>L/s</span>
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default SystemInfo;
