/**
 * QuestTracker – tracks active quest state and validates terminal steps
 */
import { QUEST_DEFINITIONS } from '../data/quests/index.js';

export default class QuestTracker {
    constructor(emitter) {
        this.emitter = emitter;
        this.activeQuest = null;        // Currently accepted quest
        this.completedStepIndex = -1;   // Index of last completed step (-1 = none)
        this.targets = {};              // Generated target data (IP, hash, etc.)
        this.completedQuests = [];      // IDs of all completed quests
        this.failedAttempts = {};       // quest id -> fail count
    }

    getQuestDefinitions() {
        return QUEST_DEFINITIONS;
    }

    getAvailableQuests(playerLevel) {
        return QUEST_DEFINITIONS.filter(q =>
            q.difficulty <= playerLevel + 1 &&
            (!this.completedQuests.includes(q.id) || q.repeatable)
        );

    }

    getCompletedQuests() {
        return this.completedQuests;
    }

    hasActiveQuest() {
        return this.activeQuest !== null;
    }

    getActiveQuest() {
        return this.activeQuest;
    }

    getActiveTargets() {
        return this.targets;
    }

    getCurrentStep() {
        if (!this.activeQuest) return null;
        const nextIndex = this.completedStepIndex + 1;
        if (nextIndex >= this.activeQuest.steps.length) return null;
        return {
            index: nextIndex,
            total: this.activeQuest.steps.length,
            ...this.activeQuest.steps[nextIndex]
        };
    }

    getCompletedStepsCount() {
        return this.completedStepIndex + 1;
    }

    getTotalSteps() {
        return this.activeQuest ? this.activeQuest.steps.length : 0;
    }

    /**
     * Accept a quest from the list. Generates random targets.
     */
    acceptQuest(questId) {
        if (this.activeQuest) return false;

        const questDef = QUEST_DEFINITIONS.find(q => q.id === questId);
        if (!questDef) return false;

        // Generate random targets
        this.targets = questDef.generateTargets();

        // Deep copy quest and substitute target placeholders into step args
        this.activeQuest = JSON.parse(JSON.stringify(questDef));
        // Remove the function (it doesn't serialize)
        delete this.activeQuest.generateTargets;

        // Resolve target placeholders in step args
        for (const step of this.activeQuest.steps) {
            let args = step.argsTemplate;
            for (const [key, value] of Object.entries(this.targets)) {
                args = args.replace(`{${key}}`, value);
            }
            step.resolvedArgs = args;
        }

        this.completedStepIndex = -1;
        this.emitter.emit('quest-accepted', {
            quest: this.activeQuest,
            targets: this.targets
        });

        return true;
    }

    /**
     * Validate a terminal command against the current quest step.
     * Returns: { valid: bool, stepCompleted: bool, questCompleted: bool, message: string }
     */
    validateCommand(command, args) {
        if (!this.activeQuest) {
            return { valid: false, stepCompleted: false, questCompleted: false, message: 'No active quest.' };
        }

        const currentStep = this.getCurrentStep();
        if (!currentStep) {
            return { valid: false, stepCompleted: false, questCompleted: false, message: 'All steps already completed.' };
        }

        // Check if the command matches the current step
        if (command !== currentStep.command) {
            return {
                valid: false,
                stepCompleted: false,
                questCompleted: false,
                message: `Wrong command. Current objective: ${currentStep.description}\n  Expected: ${currentStep.command} ${currentStep.resolvedArgs || ''}`
            };
        }

        // Check if args match (if required) - normalize whitespace for robustness
        const expectedArgs = currentStep.resolvedArgs ? currentStep.resolvedArgs.replace(/\s+/g, ' ').trim() : '';
        const providedArgs = args ? args.replace(/\s+/g, ' ').trim() : '';

        if (expectedArgs && providedArgs !== expectedArgs) {
            return {
                valid: false,
                stepCompleted: false,
                questCompleted: false,
                message: `Wrong target. Expected: ${currentStep.command} ${expectedArgs} (You typed: ${providedArgs})`
            };
        }

        // Step is valid – complete it
        this.completedStepIndex++;

        const isQuestComplete = this.completedStepIndex >= this.activeQuest.steps.length - 1;

        if (isQuestComplete) {
            return {
                valid: true,
                stepCompleted: true,
                questCompleted: true,
                message: `Step completed: ${currentStep.description}`
            };
        }

        const nextStep = this.getCurrentStep();
        return {
            valid: true,
            stepCompleted: true,
            questCompleted: false,
            message: `Step completed: ${currentStep.description}\n  Next: ${nextStep.description} → ${nextStep.command} ${nextStep.resolvedArgs || ''}`
        };
    }

    /**
     * Complete the active quest and collect rewards.
     */
    completeQuest() {
        if (!this.activeQuest) return null;

        const quest = this.activeQuest;
        if (!quest.repeatable && !this.completedQuests.includes(quest.id)) {
            this.completedQuests.push(quest.id);
        }

        const result = {
            questId: quest.id,
            questName: quest.name,
            reward: quest.reward,
            xpReward: quest.xpReward,
            repReward: quest.repReward,
            heatGain: Math.floor(quest.detectionRisk * 0.6),
            category: quest.category
        };

        this.activeQuest = null;
        this.completedStepIndex = -1;
        this.targets = {};

        this.emitter.emit('quest-completed', result);
        return result;
    }

    /**
     * Abandon the active quest.
     */
    abandonQuest() {
        if (!this.activeQuest) return false;

        const questId = this.activeQuest.id;
        if (!this.failedAttempts[questId]) this.failedAttempts[questId] = 0;
        this.failedAttempts[questId]++;

        this.emitter.emit('quest-abandoned', { questId });

        this.activeQuest = null;
        this.completedStepIndex = -1;
        this.targets = {};
        return true;
    }

    /**
     * Get a formatted status string for the terminal.
     */
    getStatusText() {
        if (!this.activeQuest) return 'No active quest. Visit DarkNet Contracts to accept one.';

        const q = this.activeQuest;
        const done = this.completedStepIndex + 1;
        const total = q.steps.length;
        const currentStep = this.getCurrentStep();

        let text = `═══ ACTIVE QUEST ═══\n`;
        text += `  ${q.name} [${q.category.toUpperCase()}]\n`;
        text += `  Progress: ${done}/${total} steps\n`;

        // Show all steps with status
        for (let i = 0; i < q.steps.length; i++) {
            const step = q.steps[i];
            const icon = i <= this.completedStepIndex ? '✓' : (i === done ? '→' : '○');
            const color = i <= this.completedStepIndex ? 'done' : (i === done ? 'current' : 'pending');
            text += `  ${icon} ${step.description}`;
            if (i === done && step.resolvedArgs) {
                text += ` (${step.command} ${step.resolvedArgs})`;
            }
            text += '\n';
        }

        if (currentStep) {
            text += `\n  NEXT: ${currentStep.command} ${currentStep.resolvedArgs || ''}`;
        }

        return text;
    }

    serialize() {
        return {
            activeQuest: this.activeQuest,
            completedStepIndex: this.completedStepIndex,
            targets: this.targets,
            completedQuests: this.completedQuests,
            failedAttempts: this.failedAttempts
        };
    }

    deserialize(data) {
        if (data) {
            this.activeQuest = data.activeQuest || null;
            this.completedStepIndex = data.completedStepIndex ?? -1;
            this.targets = data.targets || {};
            this.completedQuests = data.completedQuests || [];
            this.failedAttempts = data.failedAttempts || {};
        }
    }
}
