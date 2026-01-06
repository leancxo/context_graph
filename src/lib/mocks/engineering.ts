
export interface Incident {
    id: string;
    customerId: string; // In reality, mapped via Service, but verifying simpler here
    title: string;
    severity: 'SEV-1' | 'SEV-2' | 'SEV-3';
    status: 'Triggered' | 'Acknowledged' | 'Resolved';
    durationMinutes: number;
    resolvedAt: string;
}

const MOCK_INCIDENTS: Incident[] = [
    {
        id: 'inc_501',
        customerId: 'cust_001',
        title: 'Database primary outage US-East',
        severity: 'SEV-1',
        status: 'Resolved',
        durationMinutes: 45,
        resolvedAt: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), // 10 days ago
    },
    {
        id: 'inc_502',
        customerId: 'cust_001',
        title: 'Latency spike in API gateway',
        severity: 'SEV-2',
        status: 'Resolved',
        durationMinutes: 15,
        resolvedAt: new Date(new Date().setDate(new Date().getDate() - 20)).toISOString(), // 20 days ago
    }
];

export const MockEngineering = {
    getIncidentsForCustomer: async (customerId: string): Promise<Incident[]> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        // In a real world, this maps via Service/Domain, but for POC we just link ID
        return MOCK_INCIDENTS.filter(i => i.customerId === customerId);
    }
};
