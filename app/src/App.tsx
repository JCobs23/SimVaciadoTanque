import { useMemo, useState } from 'react';
import { useSimulation } from '@/hooks/useSimulation';
import { ConfigPanel } from '@/components/ConfigPanel';
import { MainIndicators } from '@/components/MainIndicators';
import { SystemInfo } from '@/components/SystemInfo';
import { HeightChart } from '@/components/HeightChart';
import { VolumeChart } from '@/components/VolumeChart';
import { Tank3DScene } from '@/components/Tank3D';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import './App.css';

function App() {
  // Estado para modo oscuro
  const [darkMode, setDarkMode] = useState(false);
  
  // Estado para visualización de puntos
  const [showPoints, setShowPoints] = useState(true);
  const [pointDensity, setPointDensity] = useState(20);
  
  // Hook de simulación
  const simulation = useSimulation();

  // Calcular tiempo estimado total
  const estimatedTotalTime = useMemo(() => {
    if (simulation.mode.type === 'targetTime' && simulation.params.targetTime) {
      return simulation.params.targetTime;
    }
    return simulation.physics.calculateEmptyingTime();
  }, [simulation.physics, simulation.mode.type, simulation.params.targetTime]);

  // Altura inicial para las gráficas
  const initialHeight = useMemo(() => {
    return simulation.physics.getInitialHeightValue();
  }, [simulation.physics]);

  // Calcular volumen drenado
  const drainedVolume = useMemo(() => {
    return Math.max(0, simulation.capacity - simulation.state.volume);
  }, [simulation.capacity, simulation.state.volume]);

  // Mostrar notificación al completar
  if (simulation.state.isComplete && !simulation.state.isRunning) {
    toast.success('Vaciado completo', {
      description: `Tiempo total: ${simulation.state.time.toFixed(2)} segundos`,
      duration: 3000,
    });
  }

  // Clases según modo oscuro
  const appBgClass = darkMode ? 'bg-gray-900' : 'bg-gray-100';

  return (
    <div className={`h-screen ${appBgClass} flex flex-col overflow-hidden transition-colors duration-300`}>
      <Toaster 
        position="top-center" 
        theme={darkMode ? 'dark' : 'light'}
      />

      {/* Panel de configuración desplegable superior */}
      <ConfigPanel
        params={simulation.params}
        speed={simulation.speed}
        mode={simulation.mode}
        isRunning={simulation.state.isRunning}
        isComplete={simulation.state.isComplete}
        capacity={simulation.capacity}
        validationError={simulation.validationError}
        darkMode={darkMode}
        showPoints={showPoints}
        pointDensity={pointDensity}
        onParamChange={simulation.setParam}
        onSpeedChange={simulation.setSpeed}
        onModeChange={simulation.setMode}
        onPlay={simulation.play}
        onPause={simulation.pause}
        onReset={simulation.reset}
        onExport={simulation.exportData}
        onDarkModeChange={setDarkMode}
        onShowPointsChange={setShowPoints}
        onPointDensityChange={setPointDensity}
      />

      {/* Contenido principal */}
      <main className="flex-1 p-4 overflow-hidden">
        <div className="h-full grid grid-cols-12 gap-4">
          {/* Tanque 3D (centro-izquierda) */}
          <div className={`col-span-7 rounded-lg border overflow-hidden ${
            darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <Tank3DScene
              tankDiameter={simulation.params.tankDiameter}
              tankHeight={simulation.params.tankHeight}
              waterHeight={simulation.state.height}
              orificeDiameter={simulation.params.orificeDiameter}
              currentVolume={simulation.state.volume}
              maxVolume={simulation.capacity}
              darkMode={darkMode}
            />
          </div>

          {/* Panel derecho reorganizado */}
          <div className="col-span-5 flex flex-col gap-3 h-full">
            {/* FILA SUPERIOR: Indicadores e Información del Sistema en una sola hilera */}
            <div className="flex-shrink-0 grid grid-cols-2 gap-3">
              {/* Panel 1: Indicadores principales */}
              <MainIndicators
                currentTime={simulation.state.time}
                currentHeight={simulation.state.height}
                estimatedTotalTime={estimatedTotalTime}
                isComplete={simulation.state.isComplete}
                currentVolume={simulation.state.volume}
                drainedVolume={drainedVolume}
                darkMode={darkMode}
              />

              {/* Panel 2: Información del sistema */}
              <SystemInfo
                tankArea={simulation.physics.getTankArea()}
                orificeArea={simulation.physics.getOrificeArea()}
                orificeDiameter={simulation.params.orificeDiameter}
                flowRate={simulation.state.flowRate}
                darkMode={darkMode}
              />
            </div>

            {/* ZONA INFERIOR: Gráficas verticales con más espacio */}
            {/* Panel 3: Gráfica Altura vs Tiempo */}
            <div className={`flex-[1.5] min-h-0 rounded-lg border p-2 ${
              darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              <HeightChart
                data={simulation.heightHistory}
                maxHeight={initialHeight}
                estimatedTotalTime={estimatedTotalTime}
                currentTime={simulation.state.time}
                showPoints={showPoints}
                pointDensity={pointDensity}
                darkMode={darkMode}
              />
            </div>

            {/* Panel 4: Gráfica Volumen vs Tiempo */}
            <div className={`flex-[1.5] min-h-0 rounded-lg border p-2 ${
              darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              <VolumeChart
                data={simulation.volumeHistory}
                maxVolume={simulation.capacity}
                estimatedTotalTime={estimatedTotalTime}
                currentTime={simulation.state.time}
                showPoints={showPoints}
                pointDensity={pointDensity}
                darkMode={darkMode}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
