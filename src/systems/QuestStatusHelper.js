/**
 * QuestStatusHelper v3 – Detective Mode
 * NEVER reveals exact commands, IPs, or hostnames directly.
 * Shows narrative descriptions and progress only.
 * Players must figure out the right tools and targets themselves.
 */
export default class QuestStatusHelper {
    /**
     * Get a formatted status string for the terminal 'status' command.
     * Detective-friendly: shows descriptions, NOT commands.
     */
    static getStatusText(tracker) {
        if (!tracker.activeQuest) return 'No active quest. Visit DarkNet Contracts to accept one.';

        const q = tracker.activeQuest;
        const done = tracker.completedStepIndex + 1;
        const total = q.steps.length;
        const currentStep = tracker.getCurrentStep();

        let text = `═══ ACTIVE CONTRACT ═══\n`;
        text += `  ${q.name}\n`;
        text += `  Progress: ${done}/${total} objectives\n`;

        if (currentStep) {
            text += `\n  → ${currentStep.description}\n`;
            text += `  Refer to INTEL panel for details.`;
        }

        return text;
    }

    /**
     * Detailed quest info for 'stats quest' command.
     * Shows briefing and objective descriptions only – no command spoilers.
     */
    static getDetailedStatusText(tracker) {
        if (!tracker.activeQuest) return 'No active quest.';

        const q = tracker.activeQuest;
        const done = tracker.completedStepIndex + 1;
        const total = q.steps.length;

        const pad = (str, len) => String(str || '???').padEnd(len);

        let text = `╔══════════════════════════════════════╗\n`;
        text += `║  CONTRACT: ${pad(q.name.toUpperCase(), 25)}║\n`;
        text += `╠══════════════════════════════════════╣\n`;
        text += `║  Category:    ${pad(q.category, 23)}║\n`;
        text += `║  Difficulty:  ${pad('★'.repeat(q.difficulty || 1) + '☆'.repeat(Math.max(0, 8 - (q.difficulty || 1))), 23)}║\n`;
        text += `║  Payout:      ${pad((q.reward || 0) + ' CR', 23)}║\n`;
        text += `║  Risk:        ${pad((q.detectionRisk || 0) + '% detection', 23)}║\n`;
        text += `╠══ BRIEFING ═══════════════════════════╣\n`;

        // Word-wrap the briefing at ~36 chars per line
        const briefing = q.briefing || 'No briefing available.';
        const wrappedBrief = QuestStatusHelper._wordWrap(briefing, 36);
        wrappedBrief.forEach(line => {
            text += `║  ${pad(line, 36)}║\n`;
        });

        text += `╠══ OBJECTIVES ═════════════════════════╣\n`;

        for (let i = 0; i < q.steps.length; i++) {
            const step = q.steps[i];
            let icon;
            if (i <= tracker.completedStepIndex) {
                icon = '✓';
            } else if (i === done) {
                icon = '→';
            } else {
                // Future steps are obscured – players don't know what's coming
                icon = '?';
            }

            let desc;
            if (i <= tracker.completedStepIndex) {
                // Completed steps show description
                desc = step.description;
            } else if (i === done) {
                // Current step shows description
                desc = step.description;
            } else {
                // Future steps are hidden
                desc = '█████████████████████';
            }

            const displayDesc = desc.length > 33 ? desc.substring(0, 30) + '...' : desc;
            text += `║  ${icon} ${pad(displayDesc, 35)}║\n`;
        }

        text += `╠══════════════════════════════════════╣\n`;
        text += `║  Progress:    ${pad(`${done}/${total} complete`, 23)}║\n`;

        // Required tools hint (vague)
        if (q.requiredTools && q.requiredTools.length > 0) {
            const toolCount = q.requiredTools.length;
            text += `║  Tools:       ${pad(`${toolCount} tools recommended`, 23)}║\n`;
        }

        text += `╚══════════════════════════════════════╝`;
        return text;
    }

    /**
     * Simple word-wrapping utility.
     */
    static _wordWrap(text, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';

        for (const word of words) {
            if ((currentLine + ' ' + word).trim().length > maxWidth) {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = (currentLine + ' ' + word).trim();
            }
        }
        if (currentLine) lines.push(currentLine);
        return lines;
    }
}
