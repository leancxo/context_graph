
export interface Customer {
    id: string;
    name: string;
    currentArr: number;
    renewalDate: string; // ISO date
    tier: 'Enterprise' | 'Mid-Market' | 'SMB';
}

const MOCK_CUSTOMERS: Customer[] = [
    {
        id: 'cust_001',
        name: 'Acme Corp',
        currentArr: 120000, // $120k
        renewalDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(), // 1 month from now
        tier: 'Enterprise',
    },
    {
        id: 'cust_002',
        name: 'Globex Inc',
        currentArr: 50000,
        renewalDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString(),
        tier: 'Mid-Market',
    }
];

export const MockCRM = {
    getCustomer: async (id: string): Promise<Customer | null> => {
        // Simulate API latency
        await new Promise(resolve => setTimeout(resolve, 300));
        return MOCK_CUSTOMERS.find(c => c.id === id) || null;
    },

    getAllCustomers: async (): Promise<Customer[]> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        return MOCK_CUSTOMERS;
    }
};
