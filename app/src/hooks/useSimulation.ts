import { useState, useCallback, useRef, useEffect } from 'react';
import type { 
  SimulationParams, 
  SimulationState, 
  SimulationSpeed, 
  SimulationMode 
} from '@/types/simulation';
import { DEFAULT_PARAMS } from '@/types/simulation';
import { PhysicsEngine, validateParams } from '@/core/physics';

interface UseSimulationReturn {
  params: SimulationParams;
  state: SimulationState;
  speed: SimulationSpeed;
  mode: SimulationMode;
  heightHistory: { time: number; height: number }[];
  volumeHistory: { time: number; volume: number }[];
  physics: PhysicsEngine;
  capacity: number;
  validationError: string | null;
  setParam: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void;
  setSpeed: (speed: SimulationSpeed) => void;
  setMode: (mode: SimulationMode['type']) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  exportData: () => string;
}

export function useSimulation(): UseSimulationReturn {
  // Estado de parámetros
  const [params, setParams] = useState<SimulationParams>({ ...DEFAULT_PARAMS });
  
  // Estado de modo
  const [mode, setModeState] = useState<SimulationMode>({ type: 'automatic' });
  
  // Motor de física
  const [physics] = useState<PhysicsEngine>(() => new PhysicsEngine(DEFAULT_PARAMS));
  
  // Estado de simulación
  const [state, setState] = useState<SimulationState>({
    time: 0,
    height: DEFAULT_PARAMS.tankHeight,
    volume: 0,
    velocity: 0,
    flowRate: 0,
    isRunning: false,
    isComplete: false,
  });
  
  // Velocidad de simulación
  const [speed, setSpeedState] = useState<SimulationSpeed>(1);
  
  // Historiales para las gráficas
  const [heightHistory, setHeightHistory] = useState<{ time: number; height: number }[]>([]);
  const [volumeHistory, setVolumeHistory] = useState<{ time: number; volume: number }[]>([]);
  
  // Validación
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Referencias para el loop de animación
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedSimTimeRef = useRef<number>(0);
  
  // Sincronizar refs
  const stateRef = useRef<SimulationState>(state);
  const paramsRef = useRef<SimulationParams>(params);
  const speedRef = useRef<SimulationSpeed>(speed);
  const physicsRef = useRef<PhysicsEngine>(physics);
  
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { paramsRef.current = params; }, [params]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { physicsRef.current = physics; }, [physics]);

  // Calcular capacidad
  const capacity = physics.getCapacity();

  // Validar parámetros
  useEffect(() => {
    const validation = validateParams(params);
    setValidationError(validation.error || null);
  }, [params]);

  // Inicializar volumen inicial si es 0
  useEffect(() => {
    if (params.initialVolume === 0) {
      const maxVolume = physics.getCapacity();
      setParams(prev => ({ ...prev, initialVolume: maxVolume }));
      const initialHeight = physics.volumeToHeight(maxVolume);
      setState(prev => ({ 
        ...prev, 
        volume: maxVolume, 
        height: initialHeight,
        velocity: physics.calculateVelocity(initialHeight),
        flowRate: physics.calculateFlowRate(initialHeight),
      }));
      // Inicializar historiales
      setHeightHistory([{ time: 0, height: initialHeight }]);
      setVolumeHistory([{ time: 0, volume: maxVolume }]);
    }
  }, [physics]);

  // Actualizar boquilla automáticamente en modo tiempo objetivo
  useEffect(() => {
    if (mode.type === 'targetTime' && params.targetTime && params.targetTime > 0) {
      const requiredOrifice = physics.calculateOrificeForTargetTime(params.targetTime);
      if (requiredOrifice && Math.abs(requiredOrifice - params.orificeDiameter) > 0.00001) {
        setParams(prev => ({ ...prev, orificeDiameter: requiredOrifice }));
        physics.updateParams({ orificeDiameter: requiredOrifice });
      }
    }
  }, [mode.type, params.targetTime, params.initialVolume, params.tankDiameter, params.tankHeight]);

  // Loop de simulación
  const simulationLoop = useCallback((timestamp: number) => {
    const currentState = stateRef.current;
    const currentPhysics = physicsRef.current;
    const currentSpeed = speedRef.current;
    
    if (currentState.isRunning && !currentState.isComplete) {
      // Calcular tiempo real transcurrido desde el inicio
      const elapsedRealMs = timestamp - startTimeRef.current;
      const elapsedRealSec = elapsedRealMs / 1000;
      
      // Tiempo simulado = tiempo real × factor de velocidad
      const tSim = elapsedRealSec * currentSpeed;
      
      // Obtener tiempo objetivo si existe
      const targetTime = paramsRef.current.targetTime;
      const maxTime = targetTime || currentPhysics.calculateEmptyingTime();
      
      // Verificar si llegamos al final
      if (tSim >= maxTime) {
        // Forzar condición final exacta
        setState({
          time: maxTime,
          height: 0,
          volume: 0,
          velocity: 0,
          flowRate: 0,
          isRunning: false,
          isComplete: true,
        });
        
        // Agregar punto final a las gráficas
        setHeightHistory(prev => [...prev, { time: maxTime, height: 0 }]);
        setVolumeHistory(prev => [...prev, { time: maxTime, volume: 0 }]);
      } else {
        // Usar solución analítica exacta
        const newState = currentPhysics.calculateStateAtTime(tSim);
        
        setState({
          time: tSim,
          height: newState.height,
          volume: newState.volume,
          velocity: newState.velocity,
          flowRate: newState.flowRate,
          isRunning: true,
          isComplete: false,
        });
        
        // Actualizar historiales cada 0.1s de simulación
        const lastHeightPoint = heightHistory[heightHistory.length - 1];
        
        if (!lastHeightPoint || tSim - lastHeightPoint.time >= 0.1) {
          setHeightHistory(prev => [...prev, { time: tSim, height: newState.height }]);
          setVolumeHistory(prev => [...prev, { time: tSim, volume: newState.volume }]);
        }
      }
    }
    
    animationRef.current = requestAnimationFrame(simulationLoop);
  }, [heightHistory]);

  // Iniciar/detener loop de animación
  useEffect(() => {
    animationRef.current = requestAnimationFrame(simulationLoop);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [simulationLoop]);

  // Establecer parámetro
  const setParam = useCallback(<K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => {
    setParams(prev => {
      const newParams = { ...prev, [key]: value };
      
      // Actualizar motor de física
      physicsRef.current.updateParams({ [key]: value });
      
      // Pausar y reiniciar si cambian parámetros iniciales
      if (['tankDiameter', 'tankHeight', 'orificeDiameter', 'initialVolume'].includes(key)) {
        const maxVolume = physicsRef.current.getCapacity();
        const newVolume = key === 'initialVolume' ? (value as number) : 
                         (newParams.initialVolume > maxVolume ? maxVolume : newParams.initialVolume);
        
        const initialHeight = physicsRef.current.volumeToHeight(newVolume);
        
        setState({
          time: 0,
          height: initialHeight,
          volume: newVolume,
          velocity: physicsRef.current.calculateVelocity(initialHeight),
          flowRate: physicsRef.current.calculateFlowRate(initialHeight),
          isRunning: false,
          isComplete: false,
        });
        
        setHeightHistory([{ time: 0, height: initialHeight }]);
        setVolumeHistory([{ time: 0, volume: newVolume }]);
        
        // Resetear tiempo de inicio
        startTimeRef.current = 0;
        pausedSimTimeRef.current = 0;
        
        if (key !== 'initialVolume') {
          newParams.initialVolume = newVolume;
        }
      }
      
      return newParams;
    });
  }, []);

  // Establecer velocidad
  const setSpeed = useCallback((newSpeed: SimulationSpeed) => {
    const wasRunning = stateRef.current.isRunning;
    
    // Si está corriendo, ajustar el tiempo de inicio para mantener continuidad
    if (wasRunning) {
      const currentSimTime = stateRef.current.time;
      startTimeRef.current = performance.now() - (currentSimTime / newSpeed * 1000);
    }
    
    setSpeedState(newSpeed);
  }, []);

  // Establecer modo - CORRECCIÓN: Detener simulación al cambiar de modo
  const setMode = useCallback((type: SimulationMode['type']) => {
    // Detener simulación si está corriendo
    if (stateRef.current.isRunning) {
      setState(prev => ({ ...prev, isRunning: false }));
    }
    
    // Resetear el tiempo de inicio
    startTimeRef.current = 0;
    pausedSimTimeRef.current = 0;
    
    // Cambiar el modo
    setModeState({ type });
    
    // Si volvemos a modo automático, limpiar targetTime
    if (type === 'automatic') {
      setParams(prev => ({ ...prev, targetTime: null }));
    }
  }, []);

  // Play
  const play = useCallback(() => {
    if (!state.isComplete) {
      // Si es la primera vez o se reinició, establecer tiempo de inicio
      if (startTimeRef.current === 0) {
        startTimeRef.current = performance.now();
      } else {
        // Si se pausó antes, ajustar el startTime para continuar desde donde se quedó
        startTimeRef.current = performance.now() - (state.time / speed * 1000);
      }
      setState(prev => ({ ...prev, isRunning: true }));
    }
  }, [state.isComplete, state.time, speed]);

  // Pause
  const pause = useCallback(() => {
    pausedSimTimeRef.current = state.time;
    setState(prev => ({ ...prev, isRunning: false }));
  }, [state.time]);

  // Reset
  const reset = useCallback(() => {
    const initialVolume = params.initialVolume || physics.getCapacity();
    const initialHeight = physics.volumeToHeight(initialVolume);
    
    setState({
      time: 0,
      height: initialHeight,
      volume: initialVolume,
      velocity: physics.calculateVelocity(initialHeight),
      flowRate: physics.calculateFlowRate(initialHeight),
      isRunning: false,
      isComplete: false,
    });
    
    setHeightHistory([{ time: 0, height: initialHeight }]);
    setVolumeHistory([{ time: 0, volume: initialVolume }]);
    
    startTimeRef.current = 0;
    pausedSimTimeRef.current = 0;
  }, [params.initialVolume, physics]);

  // Exportar datos a CSV
  const exportData = useCallback((): string => {
    const headers = 'tiempo_s,altura_m,volumen_L,caudal_m3s\n';
    const rows = volumeHistory.map((v, i) => {
      const h = heightHistory[i];
      const flow = physics.calculateFlowRate(h?.height || 0);
      return `${v.time.toFixed(5)},${(h?.height || 0).toFixed(5)},${v.volume.toFixed(5)},${flow.toFixed(8)}`;
    }).join('\n');
    return headers + rows;
  }, [volumeHistory, heightHistory, physics]);

  return {
    params,
    state,
    speed,
    mode,
    heightHistory,
    volumeHistory,
    physics,
    capacity,
    validationError,
    setParam,
    setSpeed,
    setMode,
    play,
    pause,
    reset,
    exportData,
  };
}
