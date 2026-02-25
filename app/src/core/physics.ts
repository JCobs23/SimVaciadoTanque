// Núcleo de física para la simulación de vaciado de tanque
// Basado en la ley de Torricelli con solución analítica exacta

import type { SimulationParams } from '@/types/simulation';

export class PhysicsEngine {
  private params: SimulationParams;
  private tankArea: number;
  private orificeArea: number;
  private capacity: number; // en litros
  private maxHeight: number;
  private k: number = 0; // Coeficiente k para solución analítica
  private h0: number = 0; // Altura inicial

  constructor(params: SimulationParams) {
    this.params = { ...params };
    this.tankArea = Math.PI * Math.pow(params.tankDiameter / 2, 2);
    this.orificeArea = Math.PI * Math.pow(params.orificeDiameter / 2, 2);
    this.maxHeight = params.tankHeight;
    this.capacity = this.tankArea * params.tankHeight * 1000; // convertir a litros
    this.updateKCoefficient();
  }

  // Calcular el coeficiente k para la solución analítica
  // k = (Cd * Ao * sqrt(2g)) / (2 * At)
  private updateKCoefficient(): void {
    this.h0 = this.getInitialHeight();
    if (this.tankArea > 0 && this.orificeArea > 0) {
      this.k = (this.params.dischargeCoeff * this.orificeArea * Math.sqrt(2 * this.params.gravity)) / (2 * this.tankArea);
    } else {
      this.k = 0;
    }
  }

  // Obtener altura inicial basada en volumen inicial
  private getInitialHeight(): number {
    const volumeM3 = (this.params.initialVolume || this.capacity) / 1000; // convertir a m³
    return volumeM3 / this.tankArea;
  }

  // Calcular áreas
  getTankArea(): number {
    return this.tankArea;
  }

  getOrificeArea(): number {
    return this.orificeArea;
  }

  getCapacity(): number {
    return this.capacity;
  }

  getMaxHeight(): number {
    return this.maxHeight;
  }

  getKCoefficient(): number {
    return this.k;
  }

  getInitialHeightValue(): number {
    return this.h0;
  }

  // Convertir volumen (L) a altura (m)
  volumeToHeight(volumeLiters: number): number {
    return (volumeLiters / 1000) / this.tankArea;
  }

  // Convertir altura (m) a volumen (L)
  heightToVolume(heightMeters: number): number {
    return this.tankArea * heightMeters * 1000;
  }

  // Velocidad de salida del fluido según Torricelli
  calculateVelocity(height: number): number {
    if (height <= 0.0001) return 0; // tolerancia
    return Math.sqrt(2 * this.params.gravity * height);
  }

  // Caudal instantáneo Q(t) = C_d * A_o * v(t)
  calculateFlowRate(height: number): number {
    if (height <= 0.0001) return 0;
    return this.params.dischargeCoeff * this.orificeArea * this.calculateVelocity(height);
  }

  // SOLUCIÓN ANALÍTICA EXACTA
  // h(t) = (sqrt(h0) - k * t)^2
  calculateHeightAtTime(time: number): number {
    if (time <= 0) return this.h0;
    
    const sqrtH0 = Math.sqrt(this.h0);
    const height = Math.pow(Math.max(0, sqrtH0 - this.k * time), 2);
    
    return height;
  }

  // Calcular el tiempo total de vaciado exacto
  // T = sqrt(h0) / k
  calculateEmptyingTime(): number {
    if (this.k <= 0 || this.h0 <= 0) return Infinity;
    return Math.sqrt(this.h0) / this.k;
  }

  // Calcular el diámetro de orificio necesario para un tiempo objetivo exacto
  // Usando la fórmula derivada de T = sqrt(h0) / k
  calculateOrificeForTargetTime(targetTime: number): number | null {
    if (targetTime <= 0 || this.h0 <= 0) return null;
    
    // k necesario: k = sqrt(h0) / T_objetivo
    const kRequired = Math.sqrt(this.h0) / targetTime;
    
    // Despejando Ao de k = (Cd * Ao * sqrt(2g)) / (2 * At)
    // Ao = (2 * At * k) / (Cd * sqrt(2g))
    const numerator = 2 * this.tankArea * kRequired;
    const denominator = this.params.dischargeCoeff * Math.sqrt(2 * this.params.gravity);
    
    if (denominator <= 0) return null;
    
    const requiredArea = numerator / denominator;
    const requiredDiameter = 2 * Math.sqrt(requiredArea / Math.PI);
    
    // Validar límites físicos razonables
    if (requiredDiameter > this.params.tankDiameter * 0.95) return null;
    if (requiredDiameter < 0.0001) return null;
    
    return requiredDiameter;
  }

  // Actualizar parámetros
  updateParams(newParams: Partial<SimulationParams>): void {
    Object.assign(this.params, newParams);
    
    if (newParams.tankDiameter !== undefined || newParams.tankHeight !== undefined) {
      this.tankArea = Math.PI * Math.pow(this.params.tankDiameter / 2, 2);
      this.maxHeight = this.params.tankHeight;
      this.capacity = this.tankArea * this.params.tankHeight * 1000;
    }
    
    if (newParams.orificeDiameter !== undefined) {
      this.orificeArea = Math.PI * Math.pow(this.params.orificeDiameter / 2, 2);
    }
    
    // Recalcular k cuando cambian parámetros relevantes
    this.updateKCoefficient();
  }

  // Calcular estado completo en un tiempo dado (solución analítica)
  calculateStateAtTime(time: number): { height: number; volume: number; flowRate: number; velocity: number } {
    const height = this.calculateHeightAtTime(time);
    const volume = this.heightToVolume(height);
    const velocity = this.calculateVelocity(height);
    const flowRate = this.calculateFlowRate(height);
    
    return { height, volume, flowRate, velocity };
  }
}

// Funciones de utilidad
export function validateParams(params: SimulationParams): { valid: boolean; error?: string } {
  if (params.tankDiameter <= 0) {
    return { valid: false, error: 'El diámetro del tanque debe ser mayor que 0' };
  }
  if (params.tankHeight <= 0) {
    return { valid: false, error: 'La altura del tanque debe ser mayor que 0' };
  }
  if (params.orificeDiameter <= 0) {
    return { valid: false, error: 'El diámetro de la boquilla debe ser mayor que 0' };
  }
  if (params.initialVolume < 0) {
    return { valid: false, error: 'El volumen inicial no puede ser negativo' };
  }
  if (params.targetTime !== null && params.targetTime <= 0) {
    return { valid: false, error: 'El tiempo objetivo debe ser mayor que 0' };
  }
  return { valid: true };
}

export function formatNumber(value: number, decimals: number = 3): string {
  if (value === 0) return '0';
  if (value < 0.001) return value.toExponential(2);
  return value.toFixed(decimals);
}

// Formato con 5 decimales para alta precisión
export function formatNumberHighPrecision(value: number): string {
  if (value === 0) return '0.00000';
  if (value < 0.00001) return value.toExponential(4);
  return value.toFixed(5);
}
