import { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  Download,
  AlertCircle,
  ChevronDown,
  Moon,
  Sun
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import type { SimulationParams, SimulationSpeed, SimulationMode } from '@/types/simulation';
import { SPEED_OPTIONS } from '@/types/simulation';

interface ConfigPanelProps {
  params: SimulationParams;
  speed: SimulationSpeed;
  mode: SimulationMode;
  isRunning: boolean;
  isComplete: boolean;
  capacity: number;
  validationError: string | null;
  darkMode: boolean;
  showPoints: boolean;
  pointDensity: number;
  onParamChange: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void;
  onSpeedChange: (speed: SimulationSpeed) => void;
  onModeChange: (mode: SimulationMode['type']) => void;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onExport: () => string;
  onDarkModeChange: (dark: boolean) => void;
  onShowPointsChange: (show: boolean) => void;
  onPointDensityChange: (density: number) => void;
}

export function ConfigPanel({
  params,
  speed,
  mode,
  isRunning,
  isComplete,
  capacity,
  validationError,
  darkMode,
  showPoints,
  pointDensity,
  onParamChange,
  onSpeedChange,
  onModeChange,
  onPlay,
  onPause,
  onReset,
  onExport,
  onDarkModeChange,
  onShowPointsChange,
  onPointDensityChange,
}: ConfigPanelProps) {
  const [isOpen, setIsOpen] = useState(true);

  // Cerrar automáticamente al iniciar
  useEffect(() => {
    if (isRunning && isOpen) {
      setIsOpen(false);
    }
  }, [isRunning]);

  const handlePlayPause = () => {
    if (isRunning) {
      onPause();
    } else {
      onPlay();
    }
  };

  const handleExport = () => {
    const csv = onExport();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulacion_vaciado_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatSpeed = (s: SimulationSpeed) => `x${s}`;

  const bgClass = darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200';
  const textClass = darkMode ? 'text-gray-100' : 'text-gray-800';
  const mutedClass = darkMode ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className="relative z-50">
      {/* Barra superior con botón de configuración */}
      <div className={`${bgClass} border-b px-4 py-2 flex items-center justify-between`}>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center gap-2 ${textClass}`}
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm">Configuración</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </Button>
          
          {/* Controles rápidos siempre visibles */}
          <div className="flex items-center gap-2 border-l border-gray-200 dark:border-gray-700 pl-4">
            <Button
              onClick={handlePlayPause}
              disabled={!!validationError || isComplete}
              variant={isRunning ? "secondary" : "default"}
              size="sm"
            >
              {isRunning ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
              {isRunning ? 'Pausa' : 'Iniciar'}
            </Button>
            <Button
              onClick={onReset}
              variant="outline"
              size="sm"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* Selector de velocidad */}
          <div className="flex items-center gap-1 border-l border-gray-200 dark:border-gray-700 pl-4">
            <span className={`text-xs ${mutedClass} mr-2`}>Velocidad:</span>
            {SPEED_OPTIONS.map((s) => (
              <Button
                key={s}
                variant={speed === s ? "default" : "ghost"}
                size="sm"
                onClick={() => onSpeedChange(s)}
                className="text-xs px-2 py-0 h-6"
              >
                {formatSpeed(s)}
              </Button>
            ))}
          </div>

          {/* Toggle modo oscuro */}
          <div className="flex items-center gap-2 border-l border-gray-200 dark:border-gray-700 pl-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDarkModeChange(!darkMode)}
              className={darkMode ? 'text-yellow-400' : 'text-gray-600'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="text-xs"
        >
          <Download className="w-3 h-3 mr-1" />
          Exportar CSV
        </Button>
      </div>

      {/* Panel desplegable */}
      {isOpen && (
        <div className={`absolute top-full left-0 right-0 ${bgClass} border-b shadow-lg`}>
          <div className="p-4 max-h-[70vh] overflow-auto">
            <div className="grid grid-cols-4 gap-6">
              {/* Modo de simulación */}
              <div className="space-y-3">
                <h4 className={`text-xs font-medium uppercase tracking-wide ${mutedClass}`}>
                  Modo de Simulación
                </h4>
                <RadioGroup
                  value={mode.type}
                  onValueChange={(v) => onModeChange(v as SimulationMode['type'])}
                  className="space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="automatic" id="automatic" />
                    <Label htmlFor="automatic" className={`text-sm cursor-pointer ${textClass}`}>
                      Tiempo automático
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="targetTime" id="targetTime" />
                    <Label htmlFor="targetTime" className={`text-sm cursor-pointer ${textClass}`}>
                      Tiempo objetivo
                    </Label>
                  </div>
                </RadioGroup>

                {mode.type === 'targetTime' && (
                  <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700 mt-2">
                    <Label htmlFor="targetTimeInput" className={`text-xs font-medium ${mutedClass}`}>
                      Tiempo objetivo (s)
                    </Label>
                    <Input
                      id="targetTimeInput"
                      name="targetTime"
                      type="number"
                      placeholder="Ingrese tiempo en segundos"
                      value={params.targetTime || ''}
                      onChange={(e) => onParamChange('targetTime', parseFloat(e.target.value) || 0)}
                      min={0.1}
                      step={0.1}
                      className={`h-9 text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                      disabled={isRunning}
                    />
                    <p className="text-xs text-amber-600">
                      La boquilla se ajustará automáticamente
                    </p>
                  </div>
                )}

                {/* Opciones de visualización de puntos */}
                <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <h4 className={`text-xs font-medium uppercase tracking-wide ${mutedClass}`}>
                    Visualización
                  </h4>
                  
                  {/* Toggle mostrar puntos */}
                  <div className="flex items-center justify-between">
                    <Label htmlFor="showPoints" className={`text-sm cursor-pointer ${textClass}`}>
                      Mostrar puntos
                    </Label>
                    <Switch
                      id="showPoints"
                      checked={showPoints}
                      onCheckedChange={onShowPointsChange}
                    />
                  </div>

                  {/* Control de densidad de puntos */}
                  {showPoints && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className={`text-xs ${mutedClass}`}>Densidad</Label>
                        <span className={`text-xs ${mutedClass}`}>{pointDensity} pts</span>
                      </div>
                      <Slider
                        value={[pointDensity]}
                        onValueChange={([value]) => onPointDensityChange(value)}
                        min={5}
                        max={100}
                        step={5}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Parámetros geométricos */}
              <div className="space-y-3">
                <h4 className={`text-xs font-medium uppercase tracking-wide ${mutedClass}`}>
                  Parámetros Geométricos
                </h4>
                
                <div className="space-y-1">
                  <Label className={`text-xs ${mutedClass}`}>Diámetro tanque (m)</Label>
                  <Input
                    type="number"
                    value={params.tankDiameter}
                    onChange={(e) => onParamChange('tankDiameter', parseFloat(e.target.value) || 0)}
                    min={0.05}
                    max={5}
                    step={0.01}
                    className={`h-8 text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                    disabled={isRunning}
                  />
                </div>

                <div className="space-y-1">
                  <Label className={`text-xs ${mutedClass}`}>Altura tanque (m)</Label>
                  <Input
                    type="number"
                    value={params.tankHeight}
                    onChange={(e) => onParamChange('tankHeight', parseFloat(e.target.value) || 0)}
                    min={0.05}
                    max={10}
                    step={0.01}
                    className={`h-8 text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                    disabled={isRunning}
                  />
                </div>
              </div>

              {/* Parámetros de fluido */}
              <div className="space-y-3">
                <h4 className={`text-xs font-medium uppercase tracking-wide ${mutedClass}`}>
                  Parámetros de Fluido
                </h4>
                
                <div className="space-y-1">
                  <Label className={`text-xs ${mutedClass}`}>Volumen inicial (L)</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={Number(params.initialVolume.toFixed(2))}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        onParamChange('initialVolume', Math.min(val, capacity));
                      }}
                      min={0}
                      max={capacity}
                      step={0.1}
                      className={`h-8 text-sm flex-1 ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                      disabled={isRunning}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onParamChange('initialVolume', capacity)}
                      disabled={isRunning}
                      className="text-xs h-8"
                    >
                      Máx
                    </Button>
                  </div>
                  <p className={`text-xs ${mutedClass}`}>Capacidad: {capacity.toFixed(1)} L</p>
                </div>

                <div className="space-y-1">
                  <Label className={`text-xs ${mutedClass}`}>Diámetro boquilla (m)</Label>
                  <Input
                    type="number"
                    value={params.orificeDiameter}
                    onChange={(e) => onParamChange('orificeDiameter', parseFloat(e.target.value) || 0)}
                    min={0.001}
                    max={0.5}
                    step={0.001}
                    className={`h-8 text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                    disabled={isRunning || mode.type === 'targetTime'}
                  />
                  {mode.type === 'targetTime' && (
                    <p className="text-xs text-amber-600">Auto-calculado</p>
                  )}
                </div>
              </div>

              {/* Parámetros avanzados */}
              <div className="space-y-3">
                <h4 className={`text-xs font-medium uppercase tracking-wide ${mutedClass}`}>
                  Avanzado
                </h4>
                
                <div className="space-y-1">
                  <Label className={`text-xs ${mutedClass}`}>Coef. descarga C_d</Label>
                  <Input
                    type="number"
                    value={params.dischargeCoeff}
                    onChange={(e) => onParamChange('dischargeCoeff', parseFloat(e.target.value) || 0.6)}
                    min={0.1}
                    max={1}
                    step={0.01}
                    className={`h-8 text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                    disabled={isRunning}
                  />
                </div>

                <div className="space-y-1">
                  <Label className={`text-xs ${mutedClass}`}>Gravedad g (m/s²)</Label>
                  <Input
                    type="number"
                    value={params.gravity}
                    onChange={(e) => onParamChange('gravity', parseFloat(e.target.value) || 9.81)}
                    min={1}
                    max={20}
                    step={0.01}
                    className={`h-8 text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : ''}`}
                    disabled={isRunning}
                  />
                </div>
              </div>
            </div>

            {/* Error de validación */}
            {validationError && (
              <div className="mt-4">
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription className="text-xs">
                    {validationError}
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ConfigPanel;
