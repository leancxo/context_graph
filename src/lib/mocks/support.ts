
export interface Ticket {
    id: string;
    customerId: string;
    title: string;
    status: 'Open' | 'Pending' | 'Solved' | 'Closed';
    priority: 'Low' | 'Normal' | 'High' | 'Urgent';
    createdAt: string;
}

const MOCK_TICKETS: Ticket[] = [
    {
        id: 'ticket_101',
        customerId: 'cust_001', // Acme
        title: 'API Rate limiting causing production issues',
        status: 'Open',
        priority: 'Urgent',
        createdAt: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), // 2 days ago
    },
    {
        id: 'ticket_102',
        customerId: 'cust_001',
        title: 'Feature request: SSO for contractors',
        status: 'Pending',
        priority: 'Normal',
        createdAt: new Date(new Date().setDate(new Date().getDate() - 15)).toISOString(),
    }
];

export const MockSupport = {
    getTicketsForCustomer: async (customerId: string): Promise<Ticket[]> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        return MOCK_TICKETS.filter(t => t.customerId === customerId);
    }
};
