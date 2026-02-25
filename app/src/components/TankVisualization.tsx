import { useMemo } from 'react';

interface TankVisualizationProps {
  tankHeight: number; // m
  tankDiameter: number; // m
  currentHeight: number; // m
  currentVolume: number; // L
  initialVolume: number; // L
  drainedVolume: number; // L
  isRunning: boolean;
  darkMode?: boolean;
}

export function TankVisualization({
  tankHeight,
  tankDiameter,
  currentHeight,
  currentVolume,
  initialVolume,
  drainedVolume,
  isRunning,
  darkMode = false,
}: TankVisualizationProps) {
  // Calcular porcentajes
  const heightPercentage = useMemo(() => {
    if (tankHeight <= 0) return 0;
    return Math.min(100, Math.max(0, (currentHeight / tankHeight) * 100));
  }, [currentHeight, tankHeight]);
  
  const drainedPercentage = useMemo(() => {
    if (initialVolume <= 0) return 0;
    return Math.min(100, Math.max(0, (drainedVolume / initialVolume) * 100));
  }, [drainedVolume, initialVolume]);
  
  // Dimensiones visuales del tanque
  const tankWidth = 120;
  const tankVisualHeight = 280;
  
  // Colores según modo
  const bgColor = darkMode ? 'bg-gray-800' : 'bg-white';
  const textColor = darkMode ? 'text-gray-100' : 'text-gray-900';
  const mutedTextColor = darkMode ? 'text-gray-400' : 'text-gray-500';
  const borderColor = darkMode ? 'border-gray-600' : 'border-gray-300';
  const panelBg = darkMode ? 'bg-gray-700' : 'bg-gray-50';
  
  return (
    <div className={`${bgColor} rounded-xl p-4 h-full flex flex-col`}>
      <h3 className={`text-lg font-semibold ${textColor} mb-4 text-center`}>
        Modelo del Tanque
      </h3>
      
      <div className="flex-1 flex items-center justify-center gap-6">
        {/* Panel izquierdo - Indicadores */}
        <div className="flex flex-col gap-3 w-32">
          {/* Volumen actual */}
          <div className={`${panelBg} rounded-lg p-3 border ${borderColor}`}>
            <p className={`text-xs ${mutedTextColor} mb-1`}>Volumen Actual</p>
            <p className={`text-xl font-bold text-blue-600 dark:text-blue-400`}>
              {currentVolume.toFixed(1)}
            </p>
            <p className={`text-xs ${mutedTextColor}`}>L</p>
          </div>
          
          {/* Volumen drenado */}
          <div className={`${panelBg} rounded-lg p-3 border ${borderColor}`}>
            <p className={`text-xs ${mutedTextColor} mb-1`}>Volumen Drenado</p>
            <p className={`text-xl font-bold text-amber-600 dark:text-amber-400`}>
              {drainedVolume.toFixed(1)}
            </p>
            <p className={`text-xs ${mutedTextColor}`}>L</p>
            <div className="mt-2 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${drainedPercentage}%` }}
              />
            </div>
          </div>
          
          {/* Altura actual */}
          <div className={`${panelBg} rounded-lg p-3 border ${borderColor}`}>
            <p className={`text-xs ${mutedTextColor} mb-1`}>Altura Actual</p>
            <p className={`text-xl font-bold text-emerald-600 dark:text-emerald-400`}>
              {(currentHeight * 100).toFixed(1)}
            </p>
            <p className={`text-xs ${mutedTextColor}`}>cm</p>
          </div>
        </div>
        
        {/* Tanque visual */}
        <div className="relative flex items-center">
          {/* Escala de altura izquierda */}
          <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-between items-end pr-1"
               style={{ height: tankVisualHeight, transform: 'translateX(-100%)' }}>
            {[0, 25, 50, 75, 100].map((pct) => (
              <div key={pct} className="flex items-center gap-1">
                <span className={`text-xs ${mutedTextColor}`}>
                  {((pct / 100) * tankHeight * 100).toFixed(0)}cm
                </span>
                <div className={`w-2 h-px ${darkMode ? 'bg-gray-500' : 'bg-gray-400'}`} />
              </div>
            ))}
          </div>
          
          {/* Contenedor del tanque */}
          <div 
            className={`relative border-2 ${borderColor} rounded-lg overflow-hidden`}
            style={{ width: tankWidth, height: tankVisualHeight }}
          >
            {/* Fondo del tanque */}
            <div className={`absolute inset-0 ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`} />
            
            {/* Agua */}
            <div
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-100"
              style={{ height: `${heightPercentage}%` }}
            >
              {/* Efecto de ondas en la superficie */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-blue-300 opacity-50">
                {isRunning && currentHeight > 0.01 && (
                  <div className="w-full h-full animate-pulse bg-blue-200" />
                )}
              </div>
              
              {/* Burbujas cuando está drenando */}
              {isRunning && currentHeight > 0.01 && (
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-1 h-1 bg-white/30 rounded-full animate-bounce"
                      style={{
                        left: `${20 + i * 15}%`,
                        bottom: `${10 + (i % 3) * 20}%`,
                        animationDelay: `${i * 0.2}s`,
                        animationDuration: `${1 + i * 0.3}s`,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
            
            {/* Líneas de referencia horizontales */}
            {[25, 50, 75].map((pct) => (
              <div
                key={pct}
                className={`absolute left-0 right-0 h-px ${darkMode ? 'bg-gray-600/50' : 'bg-gray-300/50'}`}
                style={{ bottom: `${pct}%` }}
              />
            ))}
            
            {/* Indicador de altura actual */}
            <div
              className="absolute left-0 right-0 flex items-center"
              style={{ bottom: `${heightPercentage}%` }}
            >
              <div className={`h-px w-full ${darkMode ? 'bg-emerald-400' : 'bg-emerald-500'}`} />
              <div className={`absolute right-0 px-1.5 py-0.5 rounded text-xs font-medium ${darkMode ? 'bg-emerald-900 text-emerald-300' : 'bg-emerald-100 text-emerald-700'}`}
                   style={{ transform: 'translateX(110%)' }}>
                {(currentHeight * 100).toFixed(1)}cm
              </div>
            </div>
            
            {/* Boquilla de salida */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
              <div className={`w-8 h-4 ${darkMode ? 'bg-gray-600' : 'bg-gray-400'} rounded-b-lg`} />
              {/* Flujo de salida */}
              {isRunning && currentHeight > 0.01 && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2">
                  <div 
                    className="w-3 bg-blue-400/60 rounded-full animate-pulse"
                    style={{ 
                      height: `${Math.min(40, (currentHeight / tankHeight) * 60)}px`,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          
          {/* Escala de porcentaje derecha */}
          <div className="absolute right-0 top-0 bottom-0 w-8 flex flex-col justify-between items-start pl-1"
               style={{ height: tankVisualHeight, transform: 'translateX(100%)' }}>
            {[100, 75, 50, 25, 0].map((pct) => (
              <div key={pct} className="flex items-center gap-1">
                <div className={`w-2 h-px ${darkMode ? 'bg-gray-500' : 'bg-gray-400'}`} />
                <span className={`text-xs ${mutedTextColor}`}>{pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Información adicional */}
      <div className={`mt-4 grid grid-cols-3 gap-2 text-center text-xs ${mutedTextColor}`}>
        <div>
          <p className={mutedTextColor}>Capacidad</p>
          <p className={`font-medium ${textColor}`}>{initialVolume.toFixed(1)} L</p>
        </div>
        <div>
          <p className={mutedTextColor}>Diámetro</p>
          <p className={`font-medium ${textColor}`}>{(tankDiameter * 100).toFixed(0)} cm</p>
        </div>
        <div>
          <p className={mutedTextColor}>Altura Total</p>
          <p className={`font-medium ${textColor}`}>{(tankHeight * 100).toFixed(0)} cm</p>
        </div>
      </div>
    </div>
  );
}
