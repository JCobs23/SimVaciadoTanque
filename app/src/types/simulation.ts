// Tipos para la simulación de vaciado de tanque

export interface SimulationParams {
  tankDiameter: number;      // D (m)
  tankHeight: number;        // H (m)
  orificeDiameter: number;   // d_o (m)
  initialVolume: number;     // V0 (L)
  targetTime: number | null; // T (s), null si no se especifica
  gravity: number;           // g (m/s²)
  dischargeCoeff: number;    // C_d
}

export interface SimulationState {
  time: number;              // t_sim (s)
  height: number;            // h (m)
  volume: number;            // V (L)
  flowRate: number;          // Q (m³/s)
  velocity: number;          // v (m/s)
  isRunning: boolean;
  isComplete: boolean;
}

export interface SimulationSnapshot {
  time: number;
  height: number;
  volume: number;
  flowRate: number;
}

export type SimulationSpeed = 1 | 1.5 | 1.75 | 2 | 2.5 | 3 | 5 | 10 | 20;

export interface SimulationMode {
  type: 'automatic' | 'targetTime';
}

export const DEFAULT_PARAMS: SimulationParams = {
  tankDiameter: 0.5,
  tankHeight: 1.0,
  orificeDiameter: 0.01,
  initialVolume: 0, // 0 significa usar capacidad máxima
  targetTime: null,
  gravity: 9.81,
  dischargeCoeff: 0.6,
};

export const SPEED_OPTIONS: SimulationSpeed[] = [1, 1.5, 1.75, 2, 2.5, 3, 5, 10, 20];

// Tipo para el tema de la interfaz
export type Theme = 'light' | 'dark';

// Tipo para punto de registro en gráficas
export interface RegistrationPoint {
  index: number;
  time: number;
  height: number;
  volume: number;
  reached: boolean;
}
