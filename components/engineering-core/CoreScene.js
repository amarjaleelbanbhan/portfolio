import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import CameraRig from './CameraRig';
import Planet from './Planet';

/**
 * Tracks the pointer in normalised device coordinates for camera parallax.
 *
 * Read from R3F's own per-frame state rather than a window listener, so it
 * stops when the frame loop stops and needs no cleanup of its own.
 */
function usePointerRef() {
  const pointer = useRef({ x: 0, y: 0 });
  useFrame((state) => {
    pointer.current.x = state.pointer.x;
    pointer.current.y = state.pointer.y;
  });
  return pointer;
}

export default function CoreScene({ domains, active, activeAngle, detail, reducedMotion }) {
  const pointer = usePointerRef();
  return (
    <>
      <CameraRig activeAngle={activeAngle} pointer={pointer} reducedMotion={reducedMotion} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 6]} intensity={1.1} />
      <directionalLight position={[-5, -2, -4]} intensity={0.55} color="#99c4a7" />
      <Planet domains={domains} active={active} detail={detail} />
    </>
  );
}
