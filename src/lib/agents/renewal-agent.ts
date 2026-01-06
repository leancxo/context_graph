import { MockCRM } from '../mocks/crm';
import { MockSupport } from '../mocks/support';
import { MockEngineering } from '../mocks/engineering';
import { ContextGraph, DecisionTrace, ContextSnapshot } from '../context-graph';

export interface RenewalProposal {
    customerId: string;
    proposedArr: number;
    discountApplied: number; // percentage
    reasoning: string;
    traceId: string;
}

export const RenewalAgent = {
    run: async (customerId: string): Promise<RenewalProposal> => {
        const traceId = `trace_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        const startTime = new Date().toISOString();

        // 1. Gather Context (Read Path)
        // In a real agent, this might be parallelized or iterative
        const customer = await MockCRM.getCustomer(customerId);
        if (!customer) throw new Error(`Customer ${customerId} not found`);

        const tickets = await MockSupport.getTicketsForCustomer(customerId);
        const incidents = await MockEngineering.getIncidentsForCustomer(customerId);

        // 2. Snapshot Inputs for the Trace
        const inputs: ContextSnapshot[] = [
            { system: 'CRM', tstamp: startTime, data: customer },
            { system: 'Support', tstamp: startTime, data: tickets },
            { system: 'Engineering', tstamp: startTime, data: incidents },
        ];

        // 3. Evaluate Logic (The "Brain")
        let discount = 0;
        const reasoningSteps: string[] = [];

        // Policy: Base Renewal is +5% (105% of current)
        // But we check for exceptions based on "Health"

        // Check SEV-1s in last 30 days
        // For POC, we just check if *any* exist in the mock list which are recent
        // Our mock data has one from 10 days ago.
        const recentSev1s = incidents.filter(i =>
            i.severity === 'SEV-1' &&
            new Date(i.resolvedAt).getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000)
        );

        if (recentSev1s.length > 0) {
            discount += 10;
            reasoningSteps.push(`Exception Applied: ${recentSev1s.length} recent SEV-1 outage(s) found. Granting 10% relief.`);
        }

        // Check Open Urgent Tickets
        const urgentTickets = tickets.filter(t => t.priority === 'Urgent' && t.status !== 'Closed');
        if (urgentTickets.length > 0) {
            discount += 5;
            reasoningSteps.push(`Exception Applied: ${urgentTickets.length} open Urgent ticket(s). Granting 5% goodwill.`);
        }

        // Final Calculation
        const startArr = customer.currentArr * 1.05; // Base +5% uplift policy
        const finalAmount = startArr * (1 - (discount / 100));
        const finalReasoning = reasoningSteps.length > 0 ? reasoningSteps.join('; ') : 'Standard Renewal Policy (5% Uplift). No exceptions found.';

        // 4. Create Decision Trace (Write to Context Graph)
        const trace: DecisionTrace = {
            id: traceId,
            timestamp: new Date().toISOString(),
            agentId: 'agent_renewal_v1',
            action: 'Generate Renewal Proposal',
            inputs: inputs,
            policyVersion: 'renewal_policy_v2025.1.0',
            decision: {
                proposedAmount: finalAmount,
                discountPercentage: discount,
            },
            reasoning: finalReasoning
        };

        // 5. Persist
        ContextGraph.addTrace(trace);

        return {
            customerId,
            proposedArr: finalAmount,
            discountApplied: discount,
            reasoning: finalReasoning,
            traceId
        };
    }
};
