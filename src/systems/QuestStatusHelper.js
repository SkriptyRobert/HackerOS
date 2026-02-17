/**
 * QuestStatusHelper – Handles complex text formatting for quests.
 * Separated from QuestTracker to adhere to the 400 LOC rule.
 */
export default class QuestStatusHelper {
    /**
     * Get a formatted status string for the terminal.
     */
    static getStatusText(tracker) {
        if (!tracker.activeQuest) return 'No active quest. Visit DarkNet Contracts to accept one.';

        const q = tracker.activeQuest;
        const done = tracker.completedStepIndex + 1;
        const total = q.steps.length;
        const currentStep = tracker.getCurrentStep();

        let text = `═══ ACTIVE QUEST ═══\n`;
        text += `  ${q.name} [${q.category.toUpperCase()}]\n`;
        text += `  Progress: ${done}/${total} steps\n`;

        for (let i = 0; i < q.steps.length; i++) {
            const step = q.steps[i];
            const icon = i <= tracker.completedStepIndex ? '✓' : (i === done ? '→' : '○');
            text += `  ${icon} ${step.description}`;
            if (i === done && step.resolvedArgs) {
                text += ` (${step.command} ${step.resolvedArgs})`;
            }
            text += '\n';
        }

        if (currentStep) {
            const argsStr = currentStep.resolvedArgs ? ` ${currentStep.resolvedArgs}` : '';
            text += `\n  NEXT: ${currentStep.command}${argsStr}`;
        }

        return text;
    }

    /**
     * Detailed quest info for 'stats quest' command.
     */
    static getDetailedStatusText(tracker) {
        if (!tracker.activeQuest) return 'No active quest.';

        const q = tracker.activeQuest;
        const t = tracker.targets;
        const done = tracker.completedStepIndex + 1;
        const total = q.steps.length;

        const pad = (str, len) => String(str || '???').padEnd(len);

        let text = `╔══════════════════════════════════════╗\n`;
        text += `║  QUEST: ${pad(q.name.toUpperCase(), 28)}║\n`;
        text += `╠══════════════════════════════════════╣\n`;
        text += `║  Category:    ${pad(q.category, 23)}║\n`;
        text += `║  Difficulty:  ${pad('★'.repeat(q.difficulty || 1) + '☆'.repeat(5 - (q.difficulty || 1)), 23)}║\n`;
        text += `║  Reward:      ${pad((q.reward || 0) + ' credits', 23)}║\n`;
        text += `║  XP:          ${pad((q.xpReward || 0) + ' xp', 23)}║\n`;
        text += `║  Detection:   ${pad((q.detectionRisk || 0) + '%', 23)}║\n`;
        text += `╠══ TARGET INFO ════════════════════════╣\n`;

        if (t.targetIP) text += `║  Target IP:   ${pad(t.targetIP, 23)}║\n`;
        if (t.targetHostname) text += `║  Hostname:    ${pad(t.targetHostname, 23)}║\n`;
        if (t.subnetCIDR) text += `║  Subnet:      ${pad(t.subnetCIDR, 23)}║\n`;

        if (tracker.networkSim && tracker.networkSim.activeNetwork && tracker.networkSim.activeNetwork.targetHost) {
            const vulnPorts = tracker.networkSim.activeNetwork.targetHost.ports
                .filter(p => p.vulnerable)
                .map(p => `${p.port}/${p.service}`);
            if (vulnPorts.length > 0) {
                text += `║  Vuln Ports:  ${pad(vulnPorts.join(', '), 23)}║\n`;
            }
        }

        text += `╠══ PROGRESS ═══════════════════════════╣\n`;
        text += `║  Steps:       ${pad(`${done}/${total}`, 23)}║\n`;

        for (let i = 0; i < q.steps.length; i++) {
            const step = q.steps[i];
            const icon = i <= tracker.completedStepIndex ? '✓' : (i === done ? '→' : '○');
            const desc = step.description.length > 31 ? step.description.substring(0, 28) + '...' : step.description;
            text += `║  ${icon} ${pad(desc, 35)}║\n`;
        }

        text += `╚══════════════════════════════════════╝`;
        return text;
    }
}
