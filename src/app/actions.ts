'use server';

import { RenewalAgent } from '@/lib/agents/renewal-agent';
import { DynamicRenewalAgent } from '@/lib/agents/dynamic-agent';
import { ContextGraph } from '@/lib/context-graph';
import { PolicyService } from '@/lib/policy-service';

export async function runAgentAction(customerId: string) {
    try {
        const result = await RenewalAgent.run(customerId);
        return { success: true, data: result };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

// NEW: Dynamic Agent Action
export async function runDynamicAgentAction(customerId: string) {
    try {
        const result = await DynamicRenewalAgent.run(customerId);
        return { success: true, data: result };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getTracesAction() {
    return ContextGraph.getAllTraces();
}

export async function clearGraphAction() {
    ContextGraph.clear();
    return { success: true };
}

// NEW: Policy Actions
export async function getPolicyAction() {
    return PolicyService.getActivePolicy();
}

export async function updatePolicyAction(newRules: string) {
    return PolicyService.updatePolicy(newRules);
}
