import { useState, useCallback, useRef, useEffect } from 'react';

export interface SimulationData {
  time: number;
  height: number;
  volume: number;
  flowRate: number;
}

export interface TankParams {
  tankDiameter: number; // m
  tankHeight: number; // m
  nozzleDiameter: number; // m
  dischargeCoeff: number;
  gravity: number; // m/s²
}

export type SimulationMode = 'auto' | 'target';

interface UseTankSimulationReturn {
  // Estado
  isRunning: boolean;
  isPaused: boolean;
  currentTime: number;
  currentHeight: number;
  currentVolume: number;
  flowRate: number;
  simulationData: SimulationData[];
  estimatedTime: number;
  drainedVolume: number;
  
  // Parámetros
  params: TankParams;
  simulationMode: SimulationMode;
  targetTime: number;
  speedMultiplier: number;
  pointDensity: number;
  
  // Setters
  setParams: (params: Partial<TankParams>) => void;
  setSimulationMode: (mode: SimulationMode) => void;
  setTargetTime: (time: number) => void;
  setSpeedMultiplier: (speed: number) => void;
  setPointDensity: (density: number) => void;
  
  // Controles
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  stopSimulation: () => void;
  resetSimulation: () => void;
  
  // Utilidades
  exportToCSV: () => string;
  calculateEstimatedTime: () => number;
}

const DEFAULT_PARAMS: TankParams = {
  tankDiameter: 0.5, // 50 cm
  tankHeight: 1.0, // 1 m
  nozzleDiameter: 0.01, // 1 cm
  dischargeCoeff: 0.62,
  gravity: 9.81,
};

const TIME_STEP = 0.1; // segundos (paso de simulación base)

export function useTankSimulation(): UseTankSimulationReturn {
  // Estado de parámetros
  const [params, setParamsState] = useState<TankParams>(DEFAULT_PARAMS);
  
  // Estado de simulación
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentHeight, setCurrentHeight] = useState(DEFAULT_PARAMS.tankHeight);
  const [currentVolume, setCurrentVolume] = useState(0);
  const [flowRate, setFlowRate] = useState(0);
  const [simulationData, setSimulationData] = useState<SimulationData[]>([]);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const [drainedVolume, setDrainedVolume] = useState(0);
  
  // Configuración
  const [simulationMode, setSimulationModeState] = useState<SimulationMode>('auto');
  const [targetTime, setTargetTimeState] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [pointDensity, setPointDensity] = useState(20);
  
  // Refs para la simulación
  const animationRef = useRef<number | null>(null);
  const lastFrameTime = useRef<number>(0);
  const accumulatedTime = useRef<number>(0);
  const initialVolumeRef = useRef<number>(0);
  
  // Calcular áreas
  const tankArea = Math.PI * Math.pow(params.tankDiameter / 2, 2);
  const nozzleArea = Math.PI * Math.pow(params.nozzleDiameter / 2, 2);
  
  // Calcular volumen inicial
  const initialVolume = tankArea * params.tankHeight * 1000; // en litros
  
  // Calcular tiempo estimado de vaciado (modo automático)
  const calculateEstimatedTime = useCallback((): number => {
    if (nozzleArea === 0) return Infinity;
    
    // Ecuación de Torricelli integrada
    // t = (2 * At / (Cd * Ao * sqrt(2g))) * sqrt(H)
    const time = (2 * tankArea / (params.dischargeCoeff * nozzleArea * Math.sqrt(2 * params.gravity))) 
                 * Math.sqrt(params.tankHeight);
    return time;
  }, [tankArea, nozzleArea, params.dischargeCoeff, params.gravity, params.tankHeight]);
  
  // Actualizar tiempo estimado cuando cambian parámetros
  useEffect(() => {
    const newEstimatedTime = calculateEstimatedTime();
    setEstimatedTime(newEstimatedTime);
    // Si estamos en modo automático, actualizar también el tiempo objetivo
    if (simulationMode === 'auto') {
      setTargetTimeState(newEstimatedTime);
    }
  }, [calculateEstimatedTime, simulationMode, params]);
  
  // Inicializar volumen
  useEffect(() => {
    setCurrentVolume(initialVolume);
    initialVolumeRef.current = initialVolume;
  }, [initialVolume]);
  
  // Setters con lógica adicional
  const setParams = useCallback((newParams: Partial<TankParams>) => {
    setParamsState(prev => {
      const updated = { ...prev, ...newParams };
      // Si cambia altura, actualizar altura actual
      if (newParams.tankHeight !== undefined) {
        setCurrentHeight(newParams.tankHeight);
        const newVolume = Math.PI * Math.pow(updated.tankDiameter / 2, 2) * newParams.tankHeight * 1000;
        setCurrentVolume(newVolume);
        initialVolumeRef.current = newVolume;
      }
      // Si cambia diámetro del tanque, recalcular volumen
      if (newParams.tankDiameter !== undefined && newParams.tankHeight === undefined) {
        const newVolume = Math.PI * Math.pow(newParams.tankDiameter / 2, 2) * updated.tankHeight * 1000;
        setCurrentVolume(newVolume);
        initialVolumeRef.current = newVolume;
      }
      return updated;
    });
  }, []);
  
  const setSimulationMode = useCallback((mode: SimulationMode) => {
    // Detener simulación al cambiar de modo
    if (isRunning) {
      stopSimulation();
    }
    setSimulationModeState(mode);
    // Resetear tiempo estimado y recalcular
    const newEstimatedTime = calculateEstimatedTime();
    setEstimatedTime(newEstimatedTime);
    if (mode === 'auto') {
      setTargetTimeState(newEstimatedTime);
    }
  }, [isRunning, calculateEstimatedTime]);
  
  const setTargetTime = useCallback((time: number) => {
    setTargetTimeState(time);
  }, []);
  
  // Función de simulación paso a paso (Euler)
  const simulationStep = useCallback((dt: number): boolean => {
    setCurrentHeight(prevHeight => {
      setCurrentTime(prevTime => {
        setCurrentVolume(prevVolume => {
          // Calcular velocidad de salida (Torricelli)
          const velocity = params.dischargeCoeff * Math.sqrt(2 * params.gravity * prevHeight);
          
          // Calcular caudal
          const q = nozzleArea * velocity; // m³/s
          const flowRateLps = q * 1000; // L/s
          setFlowRate(flowRateLps);
          
          // Calcular cambio de volumen
          const dV = q * dt; // m³
          const dVLiters = dV * 1000; // L
          
          // Nuevo volumen
          const newVolume = Math.max(0, prevVolume - dVLiters);
          
          // Calcular drenado acumulado
          setDrainedVolume(initialVolumeRef.current - newVolume);
          
          // Nueva altura
          const newHeight = newVolume / 1000 / tankArea;
          
          // Guardar datos para gráficas (con control de densidad)
          setSimulationData(prevData => {
            const maxPoints = pointDensity;
            const totalTime = simulationMode === 'auto' ? estimatedTime : targetTime;
            const interval = totalTime / maxPoints;
            
            // Solo agregar punto si ha pasado suficiente tiempo o es el primero
            const lastPoint = prevData[prevData.length - 1];
            if (!lastPoint || prevTime - lastPoint.time >= interval || prevTime === 0) {
              return [...prevData, {
                time: prevTime,
                height: prevHeight,
                volume: prevVolume,
                flowRate: flowRateLps
              }];
            }
            return prevData;
          });
          
          // Verificar condición de parada
          const shouldStop = simulationMode === 'auto' 
            ? newHeight <= 0.001 // Tanque casi vacío
            : prevTime >= targetTime;
          
          if (shouldStop || newHeight <= 0.001) {
            if (animationRef.current) {
              cancelAnimationFrame(animationRef.current);
              animationRef.current = null;
            }
            setIsRunning(false);
            setIsPaused(false);
          }
          
          return newVolume;
        });
        
        return prevTime + dt;
      });
      
      const velocity = params.dischargeCoeff * Math.sqrt(2 * params.gravity * prevHeight);
      const q = nozzleArea * velocity;
      const dV = q * dt;
      const newHeight = Math.max(0, prevHeight - dV / tankArea);
      
      return newHeight;
    });
    
    return true;
  }, [nozzleArea, params.dischargeCoeff, params.gravity, tankArea, simulationMode, targetTime, pointDensity, estimatedTime]);
  
  // Loop de animación
  const animate = useCallback((timestamp: number) => {
    if (!lastFrameTime.current) {
      lastFrameTime.current = timestamp;
    }
    
    const deltaTime = (timestamp - lastFrameTime.current) / 1000; // segundos reales
    lastFrameTime.current = timestamp;
    
    // Acumular tiempo según el multiplicador de velocidad
    accumulatedTime.current += deltaTime * speedMultiplier;
    
    // Procesar pasos de simulación
    while (accumulatedTime.current >= TIME_STEP) {
      simulationStep(TIME_STEP);
      accumulatedTime.current -= TIME_STEP;
    }
    
    if (isRunning && !isPaused) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [isRunning, isPaused, speedMultiplier, simulationStep]);
  
  // Iniciar simulación
  const startSimulation = useCallback(() => {
    if (isRunning) return;
    
    // Resetear si ya terminó
    if (currentHeight <= 0.001) {
      resetSimulation();
    }
    
    setIsRunning(true);
    setIsPaused(false);
    lastFrameTime.current = 0;
    accumulatedTime.current = 0;
    animationRef.current = requestAnimationFrame(animate);
  }, [isRunning, currentHeight, animate]);
  
  // Pausar simulación
  const pauseSimulation = useCallback(() => {
    setIsPaused(true);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);
  
  // Reanudar simulación
  const resumeSimulation = useCallback(() => {
    if (!isRunning) return;
    setIsPaused(false);
    lastFrameTime.current = 0;
    animationRef.current = requestAnimationFrame(animate);
  }, [isRunning, animate]);
  
  // Detener simulación
  const stopSimulation = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);
  
  // Resetear simulación
  const resetSimulation = useCallback(() => {
    stopSimulation();
    setCurrentTime(0);
    setCurrentHeight(params.tankHeight);
    setCurrentVolume(initialVolumeRef.current);
    setFlowRate(0);
    setSimulationData([]);
    setDrainedVolume(0);
    accumulatedTime.current = 0;
    lastFrameTime.current = 0;
  }, [params.tankHeight, stopSimulation]);
  
  // Exportar a CSV
  const exportToCSV = useCallback((): string => {
    const headers = ['Tiempo (s)', 'Altura (m)', 'Volumen (L)', 'Caudal (L/s)'];
    const rows = simulationData.map(d => 
      `${d.time.toFixed(4)},${d.height.toFixed(6)},${d.volume.toFixed(4)},${d.flowRate.toFixed(6)}`
    );
    return [headers.join(','), ...rows].join('\n');
  }, [simulationData]);
  
  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);
  
  return {
    isRunning,
    isPaused,
    currentTime,
    currentHeight,
    currentVolume,
    flowRate,
    simulationData,
    estimatedTime,
    drainedVolume,
    params,
    simulationMode,
    targetTime,
    speedMultiplier,
    pointDensity,
    setParams,
    setSimulationMode,
    setTargetTime,
    setSpeedMultiplier,
    setPointDensity,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    stopSimulation,
    resetSimulation,
    exportToCSV,
    calculateEstimatedTime,
  };
}
