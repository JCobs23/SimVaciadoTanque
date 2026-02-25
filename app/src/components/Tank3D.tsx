import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useMemo } from 'react';

interface Tank3DProps {
  tankDiameter: number;
  tankHeight: number;
  waterHeight: number;
  orificeDiameter: number;
  currentVolume: number;
  maxVolume: number;
  darkMode?: boolean;
}

// Componente del tanque mejorado
function Tank({ 
  tankDiameter, 
  tankHeight, 
  waterHeight, 
  orificeDiameter,
  currentVolume,
  maxVolume,
  darkMode = false
}: Tank3DProps) {
  const tankRadius = tankDiameter / 2;
  
  // Escalar para visualización (normalizar tamaño)
  const maxDim = Math.max(tankDiameter, tankHeight);
  const scaleFactor = 2.5 / maxDim;
  const visualRadius = tankRadius * scaleFactor;
  const visualHeight = tankHeight * scaleFactor;
  const visualWaterHeight = Math.max(0.01, waterHeight * scaleFactor);
  const visualOrificeRadius = Math.max(0.02, (orificeDiameter / 2) * scaleFactor);
  
  // Calcular porcentaje de volumen
  const volumePercentage = maxVolume > 0 ? (currentVolume / maxVolume) * 100 : 0;

  // Colores según modo
  const tankColor = darkMode ? '#666666' : '#444444';
  const waterColor = '#1f77b4';

  // Crear geometría del cilindro con menos aristas visibles
  const cylinderGeometry = useMemo(() => {
    return new THREE.CylinderGeometry(visualRadius, visualRadius, visualHeight, 64, 1, true);
  }, [visualRadius, visualHeight]);

  return (
    <group position={[0, 0, 0]}>
      {/* Tanque contorno - cilindro wireframe con menos segmentos verticales */}
      <group>
        {/* Líneas del contorno - solo horizontales para reducir aristas verticales */}
        <lineSegments geometry={new THREE.EdgesGeometry(cylinderGeometry)}>
          <lineBasicMaterial color={tankColor} linewidth={1} transparent opacity={0.6} />
        </lineSegments>
        
        {/* Tapa superior */}
        <mesh position={[0, visualHeight / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[visualRadius * 0.9, visualRadius, 64]} />
          <meshBasicMaterial color={tankColor} transparent opacity={0.3} />
        </mesh>
        
        {/* Base del tanque */}
        <mesh position={[0, -visualHeight / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[visualOrificeRadius, visualRadius, 64]} />
          <meshBasicMaterial color={tankColor} transparent opacity={0.3} />
        </mesh>
        
        {/* Líneas de referencia horizontales (menos visibles) */}
        {[0.25, 0.5, 0.75].map((pct) => (
          <mesh key={pct} position={[0, -visualHeight / 2 + visualHeight * pct, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[visualRadius * 0.92, visualRadius * 0.95, 64]} />
            <meshBasicMaterial color={tankColor} transparent opacity={0.2} />
          </mesh>
        ))}
      </group>

      {/* Agua con efecto de gradiente */}
      {visualWaterHeight > 0.01 && (
        <mesh 
          position={[0, -visualHeight / 2 + visualWaterHeight / 2, 0]}
        >
          <cylinderGeometry args={[visualRadius * 0.92, visualRadius * 0.92, visualWaterHeight, 64]} />
          <meshBasicMaterial 
            color={waterColor} 
            transparent 
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Superficie del agua con efecto de onda */}
      {visualWaterHeight > 0.01 && (
        <mesh 
          position={[0, -visualHeight / 2 + visualWaterHeight, 0]} 
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[visualRadius * 0.92, 64]} />
          <meshBasicMaterial 
            color="#4a9eff" 
            transparent 
            opacity={0.6}
          />
        </mesh>
      )}

      {/* Orificio */}
      <mesh 
        position={[0, -visualHeight / 2 - 0.02, 0]} 
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[visualOrificeRadius, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Indicador de altura actual - línea lateral */}
      <mesh 
        position={[visualRadius + 0.15, -visualHeight / 2 + visualWaterHeight, 0]}
      >
        <boxGeometry args={[0.3, 0.02, 0.02]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* Etiqueta HTML para mostrar datos dinámicos */}
      <Html
        position={[visualRadius + 0.8, visualHeight / 2 + 0.3, 0]}
        center
        distanceFactor={8}
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div 
          className={`px-3 py-2 rounded-lg shadow-lg text-xs font-mono ${
            darkMode ? 'bg-gray-800 text-white border border-gray-700' : 'bg-white text-gray-800 border border-gray-200'
          }`}
          style={{ minWidth: '140px' }}
        >
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Altura:</span>
              <span className="font-semibold text-emerald-500">{(waterHeight * 100).toFixed(1)} cm</span>
            </div>
            <div className="flex justify-between">
              <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Volumen:</span>
              <span className="font-semibold text-blue-500">{currentVolume.toFixed(1)} L</span>
            </div>
            <div className="flex justify-between">
              <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Llenado:</span>
              <span className="font-semibold text-amber-500">{volumePercentage.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </Html>
    </group>
  );
}

// Escena principal
export function Tank3DScene(props: Tank3DProps) {
  const { darkMode = false } = props;
  const bgColor = darkMode ? '#1f2937' : '#fafafa';
  
  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ position: [3.5, 2.5, 3.5], fov: 45 }}
        style={{ background: bgColor }}
      >
        <ambientLight intensity={1} />
        <Tank {...props} />
        <OrbitControls 
          enableZoom={true} 
          enablePan={false}
          minDistance={2}
          maxDistance={8}
          target={[0, 0, 0]}
        />
      </Canvas>
      
      {/* Etiqueta de la boquilla */}
      <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
        <div className={`inline-block px-3 py-1 rounded-lg shadow-sm ${
          darkMode ? 'bg-gray-800/90 text-gray-300' : 'bg-white/90 text-gray-600'
        }`}>
          <span className="text-sm">
            Boquilla: {(props.orificeDiameter * 100).toFixed(2)} cm
          </span>
        </div>
      </div>
    </div>
  );
}

export default Tank3DScene;
