import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// A sphere and an inclined, depth-tested debris disk mirror the opening scene.
// Each band's sample count is proportional to the number of technologies in
// that area, with the featured band highlighted as the selection changes.
export default function Planet({ domains, active, detail }) {
  const planet = useRef(null);
  const bands = useRef(null);
  const positions = useMemo(
    () =>
      domains.map((d, i) => {
        const count = (detail === 'high' ? 240 : 95) * Math.max(1, d.technologies.length);
        const xyz = new Float32Array(count * 3);
        for (let n = 0; n < count; n++) {
          const angle = n * 2.399963;
          const radius = 1.04 + i * 0.105 + Math.sin(n * 1.716) * 0.036 + 0.013 * Math.cos(n * 13.16);
          xyz[n * 3] = radius * Math.sin(angle);
          xyz[n * 3 + 1] = radius * Math.cos(angle);
          xyz[n * 3 + 2] = 0.024 * Math.sin(n * 0.318);
        }
        return xyz;
      }),
    [domains, detail],
  );
  useFrame(({ pointer }, delta) => {
    const dt = Math.min(0.08, delta);
    planet.current.rotation.y += dt * 0.085;
    const g = bands.current.rotation;
    g.x += (1.23 + pointer.y * 0.25 - g.x) * (1 - Math.exp(-dt * 4));
    g.y += (-0.37 + pointer.x * 0.25 - g.y) * (1 - Math.exp(-dt * 4));
    g.z += dt * 0.043;
  });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.81, 48, 32]} />
        <meshStandardMaterial color="#0c4e51" roughness={0.86} metalness={0.21} />
      </mesh>
      <mesh ref={planet}>
        <sphereGeometry args={[0.817, 36, 20]} />
        <meshBasicMaterial color="#79eedf" wireframe transparent opacity={0.22} />
      </mesh>
      <group ref={bands} rotation={[1.23, -0.37, 0]}>
        {domains.map((d, i) => (
          <points key={d.domain}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[positions[i], 3]} />
            </bufferGeometry>
            <pointsMaterial
              color={d.domain === active ? '#d5f7ad' : '#bfdfcb'}
              transparent
              opacity={d.domain === active ? 1 : 0.36}
              size={d.domain === active ? 0.027 : 0.013}
              depthWrite={false}
            />
          </points>
        ))}
      </group>
    </group>
  );
}
