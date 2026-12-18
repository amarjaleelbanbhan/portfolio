import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import useDeviceTier from '@/lib/useDeviceTier';
import SceneCanvas from '@/components/three/SceneCanvas';
import CoreFallback from './CoreFallback';
import { ringPercent } from './coreLayout';

const CoreScene = dynamic(() => import('./CoreScene'), { ssr: false });

export default function EngineeringCore({ domains, active, onSelect }) {
  const container = useRef(null);
  const [approaching, setApproaching] = useState(false);
  const [hover, setHover] = useState(null);
  const { tier, ready, webgl, reducedMotion } = useDeviceTier();
  const focus = hover || active;
  const activeAngle = domains.find((d) => d.domain === focus)?.angle;
  const fallback = <CoreFallback domains={domains} active={focus} />;
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setApproaching(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="orbit-map" ref={container}>
      {approaching && ready && webgl && tier > 0 ? (
        <SceneCanvas
          className="w-full h-full"
          camera={{ position: [0, 0, 7.2], fov: 45 }}
          fallback={fallback}
        >
          <CoreScene
            domains={domains}
            active={focus}
            activeAngle={activeAngle}
            detail={tier > 1 ? 'high' : 'low'}
            reducedMotion={reducedMotion}
            onHover={setHover}
            onSelect={onSelect}
          />
        </SceneCanvas>
      ) : (
        fallback
      )}
      {domains.map((item) => (
        <button
          type="button"
          key={item.domain}
          aria-pressed={item.domain === active}
          aria-label={'Explore ' + item.label}
          onPointerEnter={() => setHover(item.domain)}
          onPointerLeave={() => setHover(null)}
          onFocus={() => setHover(item.domain)}
          onBlur={() => setHover(null)}
          onClick={() => onSelect(item.domain)}
          style={{ ...ringPercent(item.angle, 42), '--field': item.color }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
