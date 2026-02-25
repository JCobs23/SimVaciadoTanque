import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Download,
  Settings2,
  Moon,
  Sun,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { TankParams, SimulationMode, SimulationData } from '@/hooks/useTankSimulation';

interface ControlPanelProps {
  params: TankParams;
  setParams: (params: Partial<TankParams>) => void;
  simulationMode: SimulationMode;
  setSimulationMode: (mode: SimulationMode) => void;
  targetTime: number;
  setTargetTime: (time: number) => void;
  estimatedTime: number;
  currentTime: number;
  isRunning: boolean;
  isPaused: boolean;
  speedMultiplier: number;
  setSpeedMultiplier: (speed: number) => void;
  pointDensity: number;
  setPointDensity: (density: number) => void;
  showPoints: boolean;
  setShowPoints: (show: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReset: () => void;
  onExport: () => void;
  simulationData: SimulationData[];
}

const SPEED_OPTIONS = [
  { value: 1, label: 'x1' },
  { value: 1.5, label: 'x1.5' },
  { value: 2, label: 'x2' },
  { value: 3, label: 'x3' },
  { value: 5, label: 'x5' },
  { value: 10, label: 'x10' },
  { value: 20, label: 'x20' },
];

export function ControlPanel({
  params,
  setParams,
  simulationMode,
  setSimulationMode,
  targetTime,
  setTargetTime,
  estimatedTime,
  currentTime,
  isRunning,
  isPaused,
  speedMultiplier,
  setSpeedMultiplier,
  pointDensity,
  setPointDensity,
  showPoints,
  setShowPoints,
  darkMode,
  setDarkMode,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
  onExport,
  simulationData,
}: ControlPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const tankArea = Math.PI * Math.pow(params.tankDiameter / 2, 2);
  const nozzleArea = Math.PI * Math.pow(params.nozzleDiameter / 2, 2);
  const initialVolume = tankArea * params.tankHeight * 1000;
  
  // Calcular caudal actual
  const currentFlowRate = params.dischargeCoeff * nozzleArea * Math.sqrt(2 * params.gravity * params.tankHeight);
  const currentFlowRateLps = currentFlowRate * 1000;
  
  const handleModeChange = (mode: SimulationMode) => {
    setSimulationMode(mode);
  };
  
  return (
    <div className="space-y-4">
      {/* Controles principales */}
      <Card className={darkMode ? 'bg-gray-800 border-gray-700' : ''}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className={`text-lg ${darkMode ? 'text-white' : ''}`}>Control de Simulación</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDarkMode(!darkMode)}
                className={darkMode ? 'text-yellow-400 hover:text-yellow-300' : 'text-gray-600'}
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Botones de control */}
          <div className="flex flex-wrap gap-2">
            {!isRunning ? (
              <Button onClick={onStart} className="flex-1 bg-green-600 hover:bg-green-700">
                <Play className="h-4 w-4 mr-2" />
                Iniciar
              </Button>
            ) : isPaused ? (
              <Button onClick={onResume} className="flex-1 bg-green-600 hover:bg-green-700">
                <Play className="h-4 w-4 mr-2" />
                Reanudar
              </Button>
            ) : (
              <Button onClick={onPause} className="flex-1 bg-amber-600 hover:bg-amber-700">
                <Pause className="h-4 w-4 mr-2" />
                Pausar
              </Button>
            )}
            
            <Button 
              onClick={onStop} 
              variant="destructive"
              disabled={!isRunning}
            >
              <Square className="h-4 w-4 mr-2" />
              Detener
            </Button>
            
            <Button 
              onClick={onReset} 
              variant="outline"
              className={darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
          
          {/* Velocidad */}
          <div>
            <Label className={`text-sm ${darkMode ? 'text-gray-300' : ''}`}>Velocidad</Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {SPEED_OPTIONS.map((speed) => (
                <Button
                  key={speed.value}
                  variant={speedMultiplier === speed.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSpeedMultiplier(speed.value)}
                  className={`text-xs ${
                    speedMultiplier === speed.value 
                      ? '' 
                      : darkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : ''
                  }`}
                >
                  {speed.label}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Modo de simulación */}
          <div>
            <Label className={`text-sm mb-2 block ${darkMode ? 'text-gray-300' : ''}`}>
              Modo de Simulación
            </Label>
            <RadioGroup
              value={simulationMode}
              onValueChange={(value) => handleModeChange(value as SimulationMode)}
              className="space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="auto" id="auto" />
                <Label htmlFor="auto" className={`text-sm ${darkMode ? 'text-gray-300' : ''}`}>
                  Tiempo automático ({estimatedTime.toFixed(1)}s)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="target" id="target" />
                <Label htmlFor="target" className={`text-sm ${darkMode ? 'text-gray-300' : ''}`}>
                  Tiempo objetivo
                </Label>
              </div>
            </RadioGroup>
            
            {simulationMode === 'target' && (
              <div className="mt-2">
                <Input
                  type="number"
                  value={targetTime}
                  onChange={(e) => setTargetTime(parseFloat(e.target.value) || 0)}
                  min={1}
                  step={1}
                  className={`${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
                />
              </div>
            )}
          </div>
          
          {/* Opciones de visualización */}
          <div className="space-y-3 pt-2 border-t dark:border-gray-700">
            <div className="flex items-center justify-between">
              <Label htmlFor="showPoints" className={`text-sm ${darkMode ? 'text-gray-300' : ''}`}>
                Mostrar puntos
              </Label>
              <Switch
                id="showPoints"
                checked={showPoints}
                onCheckedChange={setShowPoints}
              />
            </div>
            
            {showPoints && (
              <div>
                <Label className={`text-sm ${darkMode ? 'text-gray-300' : ''}`}>
                  Densidad de puntos: {pointDensity}
                </Label>
                <Slider
                  value={[pointDensity]}
                  onValueChange={([value]) => setPointDensity(value)}
                  min={5}
                  max={100}
                  step={5}
                  className="mt-1"
                />
              </div>
            )}
          </div>
          
          {/* Exportar */}
          <Button
            onClick={onExport}
            variant="outline"
            className={`w-full ${darkMode ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}`}
            disabled={simulationData.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </CardContent>
      </Card>
      
      {/* Parámetros */}
      <Card className={darkMode ? 'bg-gray-800 border-gray-700' : ''}>
        <CardHeader className="pb-3">
          <CardTitle className={`text-lg ${darkMode ? 'text-white' : ''}`}>Parámetros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Parámetros geométricos */}
          <div className="space-y-3">
            <h4 className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Geométricos
            </h4>
            
            <div>
              <Label className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Diámetro tanque (m)
              </Label>
              <Input
                type="number"
                value={params.tankDiameter}
                onChange={(e) => setParams({ tankDiameter: parseFloat(e.target.value) || 0 })}
                min={0.1}
                max={10}
                step={0.01}
                className={`mt-1 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
              />
            </div>
            
            <div>
              <Label className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Altura tanque (m)
              </Label>
              <Input
                type="number"
                value={params.tankHeight}
                onChange={(e) => setParams({ tankHeight: parseFloat(e.target.value) || 0 })}
                min={0.1}
                max={10}
                step={0.01}
                className={`mt-1 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
              />
            </div>
            
            <div>
              <Label className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Diámetro boquilla (m)
              </Label>
              <Input
                type="number"
                value={params.nozzleDiameter}
                onChange={(e) => setParams({ nozzleDiameter: parseFloat(e.target.value) || 0 })}
                min={0.001}
                max={1}
                step={0.001}
                className={`mt-1 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
              />
            </div>
          </div>
          
          {/* Parámetros avanzados */}
          <div className="pt-2 border-t dark:border-gray-700">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`flex items-center gap-2 text-sm font-medium w-full ${
                darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              <Settings2 className="h-4 w-4" />
              Avanzado
              {showAdvanced ? <ChevronUp className="h-4 w-4 ml-auto" /> : <ChevronDown className="h-4 w-4 ml-auto" />}
            </button>
            
            {showAdvanced && (
              <div className="mt-3 space-y-3">
                <div>
                  <Label className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Coef. descarga C_d
                  </Label>
                  <Input
                    type="number"
                    value={params.dischargeCoeff}
                    onChange={(e) => setParams({ dischargeCoeff: parseFloat(e.target.value) || 0 })}
                    min={0.1}
                    max={1}
                    step={0.01}
                    className={`mt-1 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
                  />
                </div>
                
                <div>
                  <Label className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Gravedad g (m/s²)
                  </Label>
                  <Input
                    type="number"
                    value={params.gravity}
                    onChange={(e) => setParams({ gravity: parseFloat(e.target.value) || 0 })}
                    min={1}
                    max={20}
                    step={0.01}
                    className={`mt-1 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Información calculada */}
      <Card className={darkMode ? 'bg-gray-800 border-gray-700' : ''}>
        <CardHeader className="pb-3">
          <CardTitle className={`text-lg ${darkMode ? 'text-white' : ''}`}>Datos Calculados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Capacidad:</span>
            <span className={`font-medium ${darkMode ? 'text-white' : ''}`}>{initialVolume.toFixed(1)} L</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Área tanque:</span>
            <span className={`font-medium ${darkMode ? 'text-white' : ''}`}>{(tankArea * 10000).toFixed(2)} cm²</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Área boquilla:</span>
            <span className={`font-medium ${darkMode ? 'text-white' : ''}`}>{(nozzleArea * 1000000).toFixed(4)} mm²</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Caudal inicial:</span>
            <span className={`font-medium ${darkMode ? 'text-white' : ''}`}>{currentFlowRateLps.toFixed(3)} L/s</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Tiempo estimado:</span>
            <span className={`font-medium ${darkMode ? 'text-white' : ''}`}>{estimatedTime.toFixed(2)} s</span>
          </div>
          <div className="flex justify-between pt-2 border-t dark:border-gray-700">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Tiempo actual:</span>
            <span className={`font-medium ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{currentTime.toFixed(2)} s</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
