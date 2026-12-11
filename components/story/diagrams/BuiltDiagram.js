import { DiagramFrame, DiagramLink, DiagramNode } from './DiagramPrimitives';

export default function BuiltDiagram({ color, reduced = false }) {
  return (
    <DiagramFrame
      title="RODIFT reporting workflow"
      desc="Field staff file a report. Managers review it and check its status."
    >
      <DiagramLink d="M 91 100 H 125 M 195 100 H 229" color={color} reduced={reduced} />
      <DiagramNode x={55} y={100} label="Report" width={72} color={color} reduced={reduced} />
      <DiagramNode x={160} y={100} label="Review" width={70} color={color} reduced={reduced} active />
      <DiagramNode x={265} y={100} label="Follow up" width={72} color={color} reduced={reduced} />
    </DiagramFrame>
  );
}
