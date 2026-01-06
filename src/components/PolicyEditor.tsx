'use client';

import { useState, useEffect } from 'react';
import { getPolicyAction, updatePolicyAction } from '@/app/actions';

export default function PolicyEditor({ onPolicyUpdate }: { onPolicyUpdate: () => void }) {
    const [policy, setPolicy] = useState<any>(null);
    const [draftRules, setDraftRules] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadPolicy();
    }, []);

    const loadPolicy = async () => {
        const p = await getPolicyAction();
        setPolicy(p);
        setDraftRules(p.rules);
    };

    const handleSave = async () => {
        setLoading(true);
        await updatePolicyAction(draftRules);
        await loadPolicy();
        setLoading(false);
        if (onPolicyUpdate) onPolicyUpdate(); // Trigger dashboard refresh if needed
    };

    if (!policy) return <div>Loading Policy...</div>;

    return (
        <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h3>Policy Governance</h3>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                        Active Version: <strong style={{ color: 'var(--accent)' }}>v{policy.version}</strong>
                    </span>
                </div>
                <button
                    className="btn"
                    onClick={handleSave}
                    disabled={loading || draftRules === policy.rules}
                    style={{ fontSize: '0.85rem' }}
                >
                    {loading ? 'Publishing...' : 'Publish New Version'}
                </button>
            </div>

            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                <strong>Agent Instructions (Natural Language):</strong><br />
                Edit the rules below to change Agent behavior in real-time.
            </p>

            <textarea
                value={draftRules}
                onChange={(e) => setDraftRules(e.target.value)}
                style={{
                    flex: 1,
                    width: '100%',
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    color: 'var(--foreground)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1rem',
                    fontFamily: 'monospace',
                    lineHeight: '1.5',
                    resize: 'none'
                }}
            />

            <div style={{ marginTop: '1rem', fontSize: '0.8rem', opacity: 0.6 }}>
                <em>Try changing "10%" to "20%" or adding "ALWAYS MAX".</em>
            </div>
        </div>
    );
}
