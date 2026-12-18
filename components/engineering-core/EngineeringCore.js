import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import useDeviceTier from '@/lib/useDeviceTier';
import SceneCanvas from '@/components/three/SceneCanvas';
import CoreFallback from './CoreFallback';
import DomainNode from './DomainNode';
import CoreConnections from './CoreConnections';

const CoreScene = dynamic(() => import('./CoreScene'), { ssr: false });

export default function EngineeringCore({ domains, active, onSelect, onExplore, title }) {
  const container = useRef(null);
  const [approaching, setApproaching] = useState(false);
  const [hover, setHover] = useState(null);
  const { tier, ready, webgl, reducedMotion } = useDeviceTier();
  const focus = hover || active;
  const current = domains.find((d) => d.domain === focus);
  const activeAngle = current?.angle;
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
    <div className="orbit-figure" ref={container}>
      <div className="orbit-map">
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
            />
          </SceneCanvas>
        ) : (
          fallback
        )}
        <CoreConnections domains={domains} active={focus} />
        {domains.map((item) => (
          <DomainNode key={item.domain} item={item} active={active} onHover={setHover} onSelect={onSelect} />
        ))}
      </div>
      <div className="orbit-detail">
        <div>
          <strong>
            {current.label} · {current.stat.value} {current.stat.label}
          </strong>
          <p>{current.technologies.map((t) => t.label).join(' · ')}</p>
        </div>
        <button type="button" onClick={onExplore}>
          Watch {title} →
        </button>
      </div>
    </div>
  );
}
