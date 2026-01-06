'use client';

import { useState, useEffect } from 'react';
import { runDynamicAgentAction, getTracesAction, clearGraphAction } from '@/app/actions';
import MetricsOverview from './MetricsOverview';
import TraceVisualizer from './TraceVisualizer';
import PolicyEditor from './PolicyEditor';

export default function Dashboard() {
    const [loading, setLoading] = useState(false);
    const [traces, setTraces] = useState<any[]>([]);
    const [selectedTrace, setSelectedTrace] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'visual' | 'json'>('visual');

    const refreshTraces = async () => {
        const t = await getTracesAction();
        setTraces(t);
        // Auto-select most recent trace if none selected
        if (!selectedTrace && t.length > 0) {
            setSelectedTrace(t[0]);
        } else if (selectedTrace && t.length > 0) {
            // Update selected if it corresponds to the same ID (unlikely here since new trace, but good practice)
            const updated = t.find(x => x.id === selectedTrace.id);
            if (updated) setSelectedTrace(updated);
            else setSelectedTrace(t[0]); // Switch to new one
        }
    };

    useEffect(() => {
        refreshTraces();
    }, []);

    const handleRunAgent = async () => {
        setLoading(true);
        await runDynamicAgentAction('cust_001');
        await refreshTraces();
        setLoading(false);
    };

    const handleClear = async () => {
        await clearGraphAction();
        setTraces([]);
        setSelectedTrace(null);
    };

    return (
        <div>
            <MetricsOverview traces={traces} />

            {/* Main Workspace: 3 Columns Grid 
         1. Policy (Input Logic) 
         2. Controls & List (Execution) 
         3. Trace (Output Audit) 
      */}
            <div className="grid-3" style={{ alignItems: 'start', gridTemplateColumns: '1.2fr 0.8fr 1.5fr', height: '600px' }}>

                {/* Col 1: Policy Governance */}
                <div style={{ height: '100%' }}>
                    <PolicyEditor onPolicyUpdate={() => { }} />
                </div>

                {/* Col 2: Execution & Feed */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
                    <section className="card">
                        <h3>Simulation</h3>
                        <p style={{ fontSize: '0.9rem' }}>Target: <strong>Acme Corp</strong></p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <button className="btn" onClick={handleRunAgent} disabled={loading}>
                                {loading ? 'Agent Thinking...' : 'Run Agent'}
                            </button>
                            <button className="btn btn-outline" onClick={handleClear} disabled={loading}>
                                Clear History
                            </button>
                        </div>
                    </section>

                    <section style={{ flex: 1, overflowY: 'auto' }}>
                        <h4 style={{ color: 'var(--foreground)', opacity: 0.7, marginBottom: '0.5rem' }}>Decision History</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {traces.length === 0 && <p style={{ opacity: 0.5, fontStyle: 'italic', fontSize: '0.9rem' }}>No decisions yet.</p>}

                            {traces.map(trace => (
                                <div
                                    key={trace.id}
                                    className="card"
                                    style={{
                                        padding: '0.75rem',
                                        cursor: 'pointer',
                                        borderColor: selectedTrace?.id === trace.id ? 'var(--accent)' : 'var(--border)',
                                        borderWidth: selectedTrace?.id === trace.id ? '2px' : '1px'
                                    }}
                                    onClick={() => setSelectedTrace(trace)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                                        <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>{new Date(trace.timestamp).toLocaleTimeString()}</span>
                                        <span style={{
                                            fontSize: '0.7rem',
                                            background: 'var(--border)',
                                            padding: '1px 4px',
                                            borderRadius: '4px'
                                        }}>
                                            {trace.policyVersion || 'v1'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h5 style={{ margin: 0, fontSize: '0.9rem' }}>{trace.action.replace('Generate Renewal Proposal', 'Renewal')}</h5>
                                        <strong style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>{(trace.decision as any).discountPercentage}%</strong>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Col 3: Visualization */}
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {selectedTrace ? (
                        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h4>Context Trace</h4>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        className="btn-outline"
                                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', background: activeTab === 'visual' ? 'var(--border)' : 'transparent' }}
                                        onClick={() => setActiveTab('visual')}
                                    >
                                        Graph
                                    </button>
                                    <button
                                        className="btn-outline"
                                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', background: activeTab === 'json' ? 'var(--border)' : 'transparent' }}
                                        onClick={() => setActiveTab('json')}
                                    >
                                        JSON
                                    </button>
                                </div>
                            </div>

                            <div style={{ flex: 1, position: 'relative' }}>
                                {activeTab === 'visual' ? (
                                    <TraceVisualizer trace={selectedTrace} />
                                ) : (
                                    <pre style={{
                                        height: '100%',
                                        overflow: 'auto',
                                        fontSize: '0.75rem',
                                        background: 'rgba(0,0,0,0.3)',
                                        padding: '0.5rem',
                                        borderRadius: '4px'
                                    }}>
                                        {JSON.stringify(selectedTrace, null, 2)}
                                    </pre>
                                )}
                            </div>

                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', fontSize: '0.85rem' }}>
                                <strong>Agent Reasoning:</strong><br />
                                <span style={{ color: 'var(--primary)' }}>{selectedTrace.reasoning}</span>
                            </div>
                        </div>
                    ) : (
                        <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                            Run the agent to see the Decision Trace.
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
