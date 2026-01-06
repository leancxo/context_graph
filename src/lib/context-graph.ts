
export interface ContextSnapshot {
    system: 'CRM' | 'Support' | 'Engineering' | 'Policy' | 'Policy Registry'; // Added 'Policy Registry'
    tstamp: string;
    data: any;
}

export interface DecisionTrace {
    id: string;
    timestamp: string;
    agentId: string;
    action: string;
    inputs: ContextSnapshot[];
    policyVersion: string;
    decision: any;
    reasoning: string;
    citations?: string[]; // Added
}

// In-memory store
let traceMemory: DecisionTrace[] = [];

export const ContextGraph = {
    addTrace: (trace: DecisionTrace) => {
        console.log(`[ContextGraph] Capturing Trace: ${trace.id}`);
        traceMemory.push(trace);
    },

    getAllTraces: () => {
        return traceMemory.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },

    getTraceById: (id: string) => {
        return traceMemory.find(t => t.id === id);
    },

    // Mock Similarity Search 
    findPrecedents: (tags: string[]): DecisionTrace[] => {
        if (tags.length === 0) return [];

        // Simple overlap search
        return traceMemory.filter(t => {
            return tags.some(tag => t.reasoning.includes(tag));
        });
    },

    clear: () => {
        traceMemory = [];
    }
};
