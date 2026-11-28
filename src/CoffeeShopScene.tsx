import { Canvas } from '@react-three/fiber';
import { Environment, Float, Html, OrbitControls, RoundedBox, Text } from '@react-three/drei';
import { Suspense, useState } from 'react';
import { MessageCircle, ArrowRight } from 'lucide-react';
import type { ThreeEvent } from '@react-three/fiber';

const details: Record<string, { title: string; body: string; phrase: string; translation: string }> = {
  counter: { title: 'The counter', body: 'Aquí puedes practicar cómo pedir algo y responder al personal.', phrase: 'Could I have a coffee, please?', translation: '¿Me podría dar un café, por favor?' },
  menu: { title: 'The menu', body: 'Observa el menú y aprende nombres de bebidas y tamaños.', phrase: 'What do you recommend?', translation: '¿Qué me recomienda?' },
  table: { title: 'A table', body: 'Imagina que ya tienes tu pedido. Practica expresiones para conversar.', phrase: 'Is this seat taken?', translation: '¿Está ocupado este asiento?' },
  door: { title: 'Welcome!', body: 'Entra a la cafetería y prepárate para saludar.', phrase: 'Good morning!', translation: '¡Buenos días!' },
};

function Hotspot({ position, color, onClick }: { position: [number, number, number]; color: string; onClick: (e: ThreeEvent<MouseEvent>) => void }) {
  return <mesh position={position} onClick={onClick} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <sphereGeometry args={[0.16, 20, 20]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
  </mesh>;
}

function CafeModel({ onSelect }: { onSelect: (key: string) => void }) {
  return <>
    <color attach="background" args={['#dce9e8']} />
    <ambientLight intensity={1.5} />
    <directionalLight position={[4, 8, 5]} intensity={2.2} castShadow />
    <group position={[0, -0.25, 0]}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#c99d75" roughness={0.9} /></mesh>
      <mesh position={[0, 2, -4.8]}><boxGeometry args={[10, 4, 0.25]} /><meshStandardMaterial color="#f2e5d4" /></mesh>
      <mesh position={[-4.8, 2, 0]}><boxGeometry args={[0.25, 4, 9.5]} /><meshStandardMaterial color="#ead9c5" /></mesh>
      <mesh position={[4.8, 2, 0]}><boxGeometry args={[0.25, 4, 9.5]} /><meshStandardMaterial color="#ead9c5" /></mesh>
      <mesh position={[0, 3.95, 0]}><boxGeometry args={[9.8, 0.18, 9.5]} /><meshStandardMaterial color="#76513e" /></mesh>
      {/* Back window */}
      <mesh position={[-2.5, 2.35, -4.64]}><boxGeometry args={[2.7, 1.8, 0.06]} /><meshStandardMaterial color="#9bcbd0" metalness={0.1} roughness={0.25} /></mesh>
      <mesh position={[-2.5, 2.35, -4.58]}><boxGeometry args={[0.09, 1.9, 0.08]} /><meshStandardMaterial color="#fff4e8" /></mesh>
      <mesh position={[-2.5, 2.35, -4.57]}><boxGeometry args={[2.8, 0.09, 0.08]} /><meshStandardMaterial color="#fff4e8" /></mesh>
      {/* Counter */}
      <RoundedBox args={[4.1, 1.15, 1.05]} radius={0.12} position={[1.7, 0.58, -2.55]} castShadow><meshStandardMaterial color="#8a5940" /></RoundedBox>
      <RoundedBox args={[4.25, 0.13, 1.18]} radius={0.06} position={[1.7, 1.2, -2.55]} castShadow><meshStandardMaterial color="#f2d8b8" /></RoundedBox>
      <mesh position={[2.4, 1.48, -2.7]}><cylinderGeometry args={[0.2, 0.2, 0.48, 24]} /><meshStandardMaterial color="#354c49" /></mesh>
      {/* Menu board */}
      <mesh position={[2.8, 2.85, -4.58]}><boxGeometry args={[2.4, 1.2, 0.12]} /><meshStandardMaterial color="#263c39" /></mesh>
      <Text position={[2.8, 3.05, -4.48]} fontSize={0.22} color="#f8e7c9" anchorX="center">COFFEE MENU</Text>
      <Text position={[2.8, 2.72, -4.47]} fontSize={0.13} color="#f8e7c9" anchorX="center">Latte  ·  Espresso  ·  Tea</Text>
      {/* Tables and chairs */}
      {[-1.9, 2.7].map((x) => <group key={x} position={[x, 0, 1.2]}>
        <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.72, 0.72, 0.13, 32]} /><meshStandardMaterial color="#d9a66f" /></mesh>
        <mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.09, 0.12, 0.85, 16]} /><meshStandardMaterial color="#6d5142" /></mesh>
        {[-0.45, 0.45].map((z) => <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.48, 0]}><boxGeometry args={[0.72, 0.12, 0.68]} /><meshStandardMaterial color="#577a70" /></mesh>
          <mesh position={[0, 0.86, -0.25]}><boxGeometry args={[0.72, 0.72, 0.12]} /><meshStandardMaterial color="#577a70" /></mesh>
        </group>)}
      </group>)}
      {/* Plants */}
      {[[-4, 0, -3], [4, 0, 3.4]].map((p, i) => <group key={i} position={p as [number, number, number]}>
        <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.28, 0.22, 0.65, 20]} /><meshStandardMaterial color="#bd8058" /></mesh>
        <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.12}><mesh position={[0, 1.05, 0]}><icosahedronGeometry args={[0.58, 1]} /><meshStandardMaterial color="#6e9b71" roughness={0.8} /></mesh></Float>
      </group>)}
      {/* Entrance */}
      <mesh position={[-4.64, 1.45, 2.5]}><boxGeometry args={[0.08, 2.8, 1.45]} /><meshStandardMaterial color="#8c6048" /></mesh>
      <Hotspot position={[1.7, 1.75, -2.55]} color="#f5b84d" onClick={(e) => { e.stopPropagation(); onSelect('counter'); }} />
      <Hotspot position={[2.8, 3.45, -4.35]} color="#83d2c1" onClick={(e) => { e.stopPropagation(); onSelect('menu'); }} />
      <Hotspot position={[-1.9, 1.35, 1.2]} color="#a9a0f4" onClick={(e) => { e.stopPropagation(); onSelect('table'); }} />
      <Hotspot position={[-4.35, 1.8, 2.5]} color="#f08f79" onClick={(e) => { e.stopPropagation(); onSelect('door'); }} />
    </group>
    <Environment preset="city" />
  </>;
}

export default function CoffeeShopScene({ onStartConversation }: { onStartConversation: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const item = selected ? details[selected] : null;
  return <div className="cafe-experience">
    <div className="cafe-toolbar"><div><span className="cafe-kicker">LINGOWORLD · 3D WORLD</span><h2>☕ Coffee Shop</h2><p>Explora el lugar y selecciona los puntos brillantes.</p></div><div className="cafe-header-actions"><span className="cafe-level">ESCENARIO 01</span><button className="primary" onClick={onStartConversation}><MessageCircle size={16}/> Iniciar conversación <ArrowRight size={15}/></button></div></div>
    <div className="cafe-canvas-wrap">
      <Canvas camera={{ position: [8, 6.4, 9], fov: 42 }} dpr={[1, 1.5]} shadows gl={{ antialias: true, powerPreference: 'low-power' }}>
        <Suspense fallback={null}><CafeModel onSelect={setSelected} /><OrbitControls makeDefault minDistance={7} maxDistance={16} maxPolarAngle={Math.PI / 2.05} minPolarAngle={0.35} target={[0, 1, 0]} /></Suspense>
      </Canvas>
      <div className="cafe-hint">Arrastra para mirar · Pellizca para acercar</div>
      {item && <div className="cafe-info"><button className="cafe-info-close" onClick={() => setSelected(null)} aria-label="Cerrar">×</button><small>ENGLISH IN CONTEXT</small><h3>{item.title}</h3><p>{item.body}</p><strong>{item.phrase}</strong><span>{item.translation}</span></div>}
    </div>
    <div className="cafe-bottom"><span><i/> 4 puntos interactivos · Sarah te espera</span><span>Vista 3D optimizada para móvil</span></div>
  </div>;
}
