import { MockCRM } from '../mocks/crm';
import { MockSupport } from '../mocks/support';
import { MockEngineering } from '../mocks/engineering';
import { ContextGraph, DecisionTrace, ContextSnapshot } from '../context-graph';
import { PolicyService } from '../policy-service';

export const DynamicRenewalAgent = {
    run: async (customerId: string) => {
        const traceId = `trace_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        const startTime = new Date().toISOString();

        // 1. Get the Instructions (The "Brain" Configuration)
        const policy = await PolicyService.getActivePolicy();

        // 2. Gather Context (Read Path)
        const customer = await MockCRM.getCustomer(customerId);
        if (!customer) throw new Error(`Customer ${customerId} not found`);

        const tickets = await MockSupport.getTicketsForCustomer(customerId);
        const incidents = await MockEngineering.getIncidentsForCustomer(customerId);

        // 3. Snapshot Inputs
        const inputs: ContextSnapshot[] = [
            { system: 'Policy Registry', tstamp: startTime, data: { id: policy.id, version: policy.version, rules: policy.rules } },
            { system: 'CRM', tstamp: startTime, data: customer },
            { system: 'Support', tstamp: startTime, data: tickets },
            { system: 'Engineering', tstamp: startTime, data: incidents },
        ];

        // 4. Logic & Precedent Retrieval

        let discount = 0;
        const reasoningSteps: string[] = [];
        const policyText = policy.rules.toUpperCase();

        // -- LOGIC START --

        // Precedent Check (The "Memory" Step)
        const contextTags: string[] = [];
        if (incidents.some(i => i.severity === 'SEV-1')) contextTags.push('SEV-1');
        if (tickets.some(t => t.priority === 'Urgent')) contextTags.push('Urgent');

        // Search for precedents 
        const precedents = ContextGraph.findPrecedents(contextTags);
        const validPrecedent = precedents.find(p => (p.decision as any).discountPercentage > 10);

        const validPrecedentId = validPrecedent?.id;

        if (validPrecedent) {
            const pDiscount = (validPrecedent.decision as any).discountPercentage;
            discount = pDiscount;
            reasoningSteps.push(`Precedent Cited: Found similar case (${validPrecedent.id}) with matching conditions (${contextTags.join(', ')}). Aligning decision to ${pDiscount}% discount.`);
        } else {
            // Fallback to Standard Rule Engine

            // Check SEV-1 Rule
            if (policyText.includes('SEV-1') && policyText.includes('DISCOUNT')) {
                let ruleAmount = 10;
                const match = policy.rules.match(/SEV-1.*?(\d+)%/i);
                if (match) ruleAmount = parseInt(match[1]);

                const recentSev1s = incidents.filter(i => i.severity === 'SEV-1');
                if (recentSev1s.length > 0) {
                    discount += ruleAmount;
                    reasoningSteps.push(`Executed Policy Rule (SEV-1): Found ${recentSev1s.length} outage(s). Applied ${ruleAmount}% discount.`);
                }
            }

            // Check Urgent Ticket Rule
            if (policyText.includes('URGENT') && policyText.includes('DISCOUNT')) {
                let ruleAmount = 5;
                const match = policy.rules.match(/Urgent.*?(\d+)%/i);
                if (match) ruleAmount = parseInt(match[1]);

                const urgentTickets = tickets.filter(t => t.priority === 'Urgent' && t.status !== 'Closed');
                if (urgentTickets.length > 0) {
                    discount += ruleAmount;
                    reasoningSteps.push(`Executed Policy Rule (Urgent): Found ${urgentTickets.length} ticket(s). Applied ${ruleAmount}% discount.`);
                }
            }

            // Check "Aggressive" Override
            if (policyText.includes('ALWAYS MAX')) {
                discount = 50;
                reasoningSteps.push(`Executed Policy Rule (Override): "ALWAYS MAX" detected. Applying 50% cap.`);
            }
        }

        // -- LOGIC END --

        // Final Calculation
        const startArr = customer.currentArr * 1.05; // Base +5%
        const finalAmount = startArr * (1 - (discount / 100));
        const finalReasoning = reasoningSteps.length > 0 ? reasoningSteps.join('; ') : 'Standard Policy executed. No exception conditions met.';

        // 5. Create Trace
        const trace: DecisionTrace = {
            id: traceId,
            timestamp: new Date().toISOString(),
            agentId: 'agent_renewal_dynamic_v1',
            action: 'Generate Renewal Proposal (Dynamic)',
            inputs: inputs,
            policyVersion: `v${policy.version}`,
            decision: {
                proposedAmount: finalAmount,
                discountPercentage: discount,
            },
            reasoning: finalReasoning,
            citations: validPrecedentId ? [validPrecedentId] : []
        };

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
