
import { DecisionTrace } from "@/lib/context-graph";

export default function MetricsOverview({ traces }: { traces: DecisionTrace[] }) {
    const total = traces.length;

    // Calculate Exception Rate (decisions where discount > 0)
    const exceptions = traces.filter(t => (t.decision as any).discountPercentage > 0).length;
    const exceptionRate = total > 0 ? Math.round((exceptions / total) * 100) : 0;

    // Calculate specific savings
    // (In a real app, track old vs new ARR. Here we sum the discount %)
    const totalDiscount = traces.reduce((acc, t) => acc + ((t.decision as any).discountPercentage || 0), 0);

    return (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
            <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Decisions Processed</p>
                <h2 style={{ margin: '0.5rem 0 0', fontSize: '2.5rem' }}>{total}</h2>
            </div>

            <div className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Exception Rate</p>
                <h2 style={{ margin: '0.5rem 0 0', fontSize: '2.5rem' }}>{exceptionRate}<span style={{ fontSize: '1.5rem' }}>%</span></h2>
            </div>

            <div className="card" style={{ borderLeft: '4px solid var(--success-hsl)' }}> // Note: color var usage fix needed if var not CSS compliant, but raw color works
                <p style={{ margin: 0, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg. Discount</p>
                <h2 style={{ margin: '0.5rem 0 0', fontSize: '2.5rem' }}>
                    {total > 0 ? Math.round(totalDiscount / total) : 0}<span style={{ fontSize: '1.5rem' }}>%</span>
                </h2>
            </div>
        </div>
    );
}
