import { motion } from 'framer-motion';
import { DiagramFrame } from './DiagramPrimitives';

// A drawing of the public workflow. These are schematic controls.
export default function BuiltDiagram({ color, reduced, step }) {
  const warm = '#eebe7c';
  const progress = [48, 156, 270][step];
  const active = (i) => (step === i ? color : '#809789');
  return (
    <DiagramFrame
      title="RODIFT reporting workflow"
      desc="Field staff file a report. Managers review it and check its status."
    >
      <g stroke={color} strokeWidth=".7" opacity=".55" strokeDasharray="2 3" fill="none">
        <path d="M72 88H98M210 88H233M48 141V176M156 139V176M270 138V176" />
      </g>
      <g fill="#111d19" stroke={active(0)} strokeWidth="1.25">
        <rect x="21" y="32" width="54" height="100" rx="8" />
        <path d="M39 38H57M41 126H55" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="26" y="44" width="44" height="76" rx="2.5" fill="#1e3026" stroke="none" />
        <path d="M28 68L39 55L45 62L52 58L64 68Z" fill={color} fillOpacity=".22" strokeWidth=".8" />
        <circle cx="59" cy="52" r="2" fill={warm} stroke="none" />
        <path d="M31 80H60M31 86H64M31 92H49" strokeWidth="2.2" />
        <rect x="31" y="103" width="33" height="10" rx="1.5" fill={active(0)} stroke="none" />
        <path d="M42 108H53L50 105M53 108L50 111" stroke="#111d19" />
      </g>
      <g stroke={active(1)} fill="#111d19" strokeWidth="1.25">
        <rect x="98" y="44" width="116" height="77" rx="4" />
        <path d="M98 55H214M149 122L146 131H166L163 122M138 132H174" />
        <circle cx="105" cy="50" r="1.2" fill={warm} stroke="none" />
        <path d="M111 50H115M119 50H123" strokeWidth="2" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={'translate(106 ' + (63 + i * 13) + ')'}>
            <rect
              width="100"
              height="10"
              rx="1"
              fill={i === 1 ? active(1) : color}
              fillOpacity={i === 1 ? 0.25 : 0.065}
              stroke="none"
            />
            <circle cx="6" cy="5" r="2" fill={i === 1 && step < 2 ? warm : color} stroke="none" />
            <path d={'M13 5h' + (39 - i * 5) + 'M61 5h12M82 5h12'} strokeWidth="1.6" />
          </g>
        ))}
      </g>
      <g stroke={active(2)} fill="#111d19">
        <rect x="241" y="44" width="58" height="78" rx="4" />
        <rect x="257" y="40" width="26" height="9" rx="2" />
        <circle cx="270" cy="74" r="14" fill={step === 2 ? color : 'none'} />
        <motion.path
          d="M263 74L268 79L278 68"
          fill="none"
          stroke={step === 2 ? '#111d19' : active(2)}
          strokeWidth="2.7"
          initial={false}
          animate={{ pathLength: step === 2 ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.46 }}
        />
        <path d="M251 99H289M251 106H281" strokeWidth="2" />
      </g>
      <path d="M17 176H303" stroke={color} opacity=".24" />
      <motion.path
        d="M17 176H303"
        stroke={color}
        initial={false}
        animate={{ pathLength: (progress - 17) / 286 }}
        transition={{ duration: reduced ? 0 : 0.46 }}
      />
      {['Report', 'Review', 'Follow up'].map((title, i) => {
        const x = [48, 156, 270][i];
        return (
          <g key={title}>
            <circle
              cx={x}
              cy="176"
              r={step === i ? 4 : 2.5}
              fill={i <= step ? color : '#14251a'}
              stroke={active(i)}
            />
            <text
              x={x}
              y="158"
              fontSize="10"
              textAnchor="middle"
              className="font-code"
              fill={step === i ? color : '#cccfc4'}
            >
              {title}
            </text>
          </g>
        );
      })}
      <motion.circle
        r="7"
        cy="176"
        stroke={color}
        fill="none"
        initial={false}
        animate={{ cx: progress }}
        transition={{ duration: reduced ? 0 : 0.46 }}
      />
    </DiagramFrame>
  );
}
