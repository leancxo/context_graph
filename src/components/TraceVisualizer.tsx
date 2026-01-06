
import { DecisionTrace } from "@/lib/context-graph";

export default function TraceVisualizer({ trace }: { trace: DecisionTrace }) {
    if (!trace) return null;

    // Simple Force-like Layout Calculation
    // Center is (400, 200)
    const cx = 400;
    const cy = 200;
    const radius = 150;

    const inputs = trace.inputs;

    // Calculate positions for inputs in a circle around center
    const nodes = inputs.map((input, i) => {
        const angle = (i / inputs.length) * 2 * Math.PI - (Math.PI / 2); // Start top
        return {
            ...input,
            x: cx + radius * Math.cos(angle),
            y: cy + radius * Math.sin(angle),
            label: input.system
        };
    });

    return (
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <h4>Decision Map: <span style={{ fontFamily: 'monospace', color: 'var(--accent)' }}>{trace.id}</span></h4>
                <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>Visualizing Logic Flow</span>
            </div>

            <svg width="100%" height="100%" viewBox="0 0 800 400" style={{ overflow: 'visible' }}>
                <defs>
                    <marker id="arrow" markerWidth="10" markerHeight="10" refX="28" refY="3" orient="auto" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="var(--border)" />
                    </marker>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Links */}
                {nodes.map((node, i) => (
                    <line
                        key={`link-${i}`}
                        x1={node.x} y1={node.y}
                        x2={cx} y2={cy}
                        stroke="var(--border)"
                        strokeWidth="2"
                        markerEnd="url(#arrow)"
                    />
                ))}

                {/* Input Nodes */}
                {nodes.map((node, i) => (
                    <g key={`node-${i}`}>
                        <circle
                            cx={node.x} cy={node.y}
                            r="30"
                            fill="var(--card)"
                            stroke="var(--accent)"
                            strokeWidth="2"
                        />
                        <text
                            x={node.x} y={node.y + 45}
                            textAnchor="middle"
                            fill="var(--foreground)"
                            fontSize="12"
                            fontWeight="bold"
                        >
                            {node.label}
                        </text>

                        {/* Icon shorthand inside circle */}
                        <text x={node.x} y={node.y + 5} textAnchor="middle" fill="var(--accent)" fontSize="14">
                            {node.system === 'CRM' ? '$' : node.system === 'Support' ? '!' : '⚡'}
                        </text>
                    </g>
                ))}

                {/* Center Decision Node */}
                <g filter="url(#glow)">
                    <circle cx={cx} cy={cy} r="45" fill="var(--primary)" />
                    <text x={cx} y={cy + 5} textAnchor="middle" fill="white" fontWeight="bold">Action</text>
                    <text x={cx} y={cy + 70} textAnchor="middle" fill="var(--primary)" fontSize="14" fontWeight="bold">
                        Renew
                    </text>
                </g>

            </svg>

            {/* Legend / Key Details overlay */}
            <div style={{
                marginTop: 'auto',
                background: 'rgba(0,0,0,0.3)',
                padding: '0.5rem',
                borderRadius: '4px',
                fontSize: '0.85rem'
            }}>
                <strong>Reasoning:</strong> {trace.reasoning}
            </div>
        </div>
    );
}
