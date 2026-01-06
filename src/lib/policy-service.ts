
export interface Policy {
    id: string;
    version: number;
    name: string;
    rules: string; // The "Prompt" or "Instructions" for the agent
    isActive: boolean;
    createdAt: string;
}

// Initial "Hardcoded" equivalent policy
const INITIAL_POLICY: Policy = {
    id: 'pol_renewal_std',
    version: 1,
    name: 'Standard Renewal Guidelines',
    rules: `
1. Base Renewal Price is Current ARR + 5%.
2. IF Customer has Active SEV-1 Outage (within 30 days) -> Grant 10% Discount.
3. IF Customer has Urgent Tickets (Open) -> Grant 5% Discount.
4. Maximum total discount is 20%.
  `.trim(),
    isActive: true,
    createdAt: new Date().toISOString()
};

let policies: Policy[] = [INITIAL_POLICY];

export const PolicyService = {
    getActivePolicy: async (): Promise<Policy> => {
        // Simulate latency
        await new Promise(resolve => setTimeout(resolve, 200));
        return policies.find(p => p.isActive) || INITIAL_POLICY;
    },

    updatePolicy: async (newRules: string): Promise<Policy> => {
        const current = policies.find(p => p.isActive) || INITIAL_POLICY;
        const nextVersion = current.version + 1;

        const newPolicy: Policy = {
            ...current,
            version: nextVersion,
            rules: newRules,
            createdAt: new Date().toISOString()
        };

        // In a real DB, we'd set old ones to inactive. 
        // Here we just push to the list and our getActive finds the last one or we filter.
        // Let's just prepend so find returns it, or managing state simpler:
        policies = [newPolicy, ...policies]; // Stack, newest first

        return newPolicy;
    },

    getHistory: async (): Promise<Policy[]> => {
        return policies;
    }
};
