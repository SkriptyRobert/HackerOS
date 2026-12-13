/**
 * QuestTracker – tracks active quest state and validates terminal steps
 */
import { QUEST_DEFINITIONS } from '../data/quests/index.js';
import QuestStatusHelper from './QuestStatusHelper.js';

export default class QuestTracker {
    constructor(emitter) {
        this.emitter = emitter;
        this.activeQuest = null;
        this.completedStepIndex = -1;
        this.targets = {};
        this.completedQuests = [];
        this.failedAttempts = {};
        this.networkSim = null;          // Set externally from main.js systems
        this.totalQuestsCompleted = 0;   // For tutorial hint system
        this.repeatableStats = {};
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
        this.targets = typeof questDef.generateTargets === 'function' ? questDef.generateTargets() : {};

        // Deep copy quest and substitute target placeholders into step args
        this.activeQuest = JSON.parse(JSON.stringify(questDef));
        delete this.activeQuest.generateTargets;

        // Resolve target placeholders in step args
        for (const step of this.activeQuest.steps) {
            if (step.argsTemplate) {
                let args = step.argsTemplate;
                for (const [key, value] of Object.entries(this.targets)) {
                    args = args.replace(`{${key}}`, value);
                }
                step.resolvedArgs = args;
            } else {
                step.resolvedArgs = '';
            }
        }

        // Initialize network simulation for detective quests
        if (questDef.networkEnv && this.networkSim) {
            const targetHint = questDef.targetHint || {};
            // Resolve hint placeholders
            const resolvedHint = {};
            for (const [key, value] of Object.entries(targetHint)) {
                let v = String(value);
                for (const [tk, tv] of Object.entries(this.targets)) {
                    v = v.replace(`{${tk}}`, tv);
                }
                resolvedHint[key] = v;
            }
            this.networkSim.generateNetwork(questDef.networkEnv, resolvedHint);

            // Store the target IP and subnet for the quest
            if (this.networkSim.activeNetwork) {
                this.targets.subnetCIDR = this.networkSim.activeNetwork.subnetCIDR;
                this.targets.targetIP = this.networkSim.activeNetwork.targetHost.ip;
                this.targets.targetHostname = this.networkSim.activeNetwork.targetHost.hostname;

                // Re-resolve step args with new target data
                for (const step of this.activeQuest.steps) {
                    if (step.argsTemplate) {
                        let args = step.argsTemplate;
                        for (const [key, value] of Object.entries(this.targets)) {
                            args = args.replace(`{${key}}`, value);
                        }
                        step.resolvedArgs = args;
                    }
                }
            }
        }

        this.completedStepIndex = -1;
        this.emitter.emit('quest-accepted', {
            quest: this.activeQuest,
            targets: this.targets
        });
        this.emitter.emit('quest-updated', this.activeQuest);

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
            // For detective quests, show hint based on tutorial level
            const hint = this._getHint(currentStep);
            return {
                valid: false,
                stepCompleted: false,
                questCompleted: false,
                message: `Wrong command. Current objective: ${currentStep.description}${hint}`
            };
        }

        // File transfer objectives must match the exact contract filename.
        const normalizedArgs = args ? args.replace(/\\s+/g, ' ').trim() : '';
        const expectedFile = currentStep.resolvedArgs ? currentStep.resolvedArgs.trim() : '';
        if (['download', 'upload'].includes(command) && expectedFile && normalizedArgs !== expectedFile) {
            return { valid: false, stepCompleted: false, questCompleted: false,
                message: `Wrong file. This contract requires: ${expectedFile}` };
        }

        // Flexible validation based on step validation type
        const validationType = currentStep.validation || 'any';
        const expectedArgs = currentStep.resolvedArgs ? currentStep.resolvedArgs.replace(/\s+/g, ' ').trim() : '';
        const providedArgs = args ? args.replace(/\s+/g, ' ').trim() : '';

        let argsValid = false;

        switch (validationType) {
            case 'none':
                // Command alone is enough (e.g., sniff, encrypt)
                argsValid = true;
                break;
            case 'any':
                // Any non-empty args accepted (player discovers what to type)
                argsValid = providedArgs.length > 0;
                if (!argsValid) {
                    return {
                        valid: false, stepCompleted: false, questCompleted: false,
                        message: `${currentStep.command} requires a target argument.`
                    };
                }
                break;
            case 'contains':
                // Args must contain a substring (partial match)
                argsValid = expectedArgs ? providedArgs.includes(expectedArgs) : true;
                break;
            case 'target-ip-port':
                // Must match the target IP AND the vulnerable port
                if (this.networkSim && this.networkSim.activeNetwork) {
                    const targetIp = this.networkSim.activeNetwork.targetHost.ip;
                    const vulnPort = this.networkSim.activeNetwork.targetHost.ports.find(p => p.vulnerable)?.port;
                    argsValid = providedArgs === `${targetIp} ${vulnPort}`;
                    if (!argsValid) {
                        return {
                            valid: false, stepCompleted: false, questCompleted: false,
                            message: `Invalid target or port. You must connect to the correct IP and vulnerable port (e.g. connect ${targetIp} ${vulnPort || '21'}).`
                        };
                    }
                } else {
                    argsValid = !expectedArgs || providedArgs === expectedArgs;
                }
                break;
            case 'target-ip':
                // Must match the target IP from network simulation
                if (this.networkSim && this.networkSim.activeNetwork) {
                    // Extract just the IP part (first word) to handle "connect <ip> <port>"
                    const providedIp = providedArgs.split(' ')[0];
                    argsValid = providedIp === this.networkSim.activeNetwork.targetHost.ip;
                    if (!argsValid) {
                        return {
                            valid: false, stepCompleted: false, questCompleted: false,
                            message: `That's not the right target. Investigate the network to find the correct host.`
                        };
                    }
                } else {
                    argsValid = !expectedArgs || providedArgs === expectedArgs;
                }
                break;
            case 'subnet':
                // Must match the target subnet
                if (this.networkSim && this.networkSim.activeNetwork) {
                    argsValid = providedArgs === this.networkSim.activeNetwork.subnetCIDR;
                } else {
                    argsValid = !expectedArgs || providedArgs === expectedArgs;
                }
                if (!argsValid) {
                    return {
                        valid: false, stepCompleted: false, questCompleted: false,
                        message: `Wrong subnet. Check the quest briefing for network clues.`
                    };
                }
                break;
            case 'exact':
            default:
                argsValid = !expectedArgs || providedArgs === expectedArgs;
                if (!argsValid) {
                    return {
                        valid: false, stepCompleted: false, questCompleted: false,
                        message: `Wrong target. Expected: ${currentStep.command} ${expectedArgs} (You typed: ${providedArgs})`
                    };
                }
                break;
        }

        // Step is valid – complete it
        this.completedStepIndex++;
        this.emitter.emit('quest-updated', this.activeQuest);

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
        const nextHint = this._getHint(nextStep);
        return {
            valid: true,
            stepCompleted: true,
            questCompleted: false,
            message: `Step completed: ${currentStep.description}\n  Next: ${nextStep.description}${nextHint}`
        };
    }

    /**
     * Generate hint text based on tutorial progress.
     * First 3 quests: full command hints. Quests 4-6: partial hints. 7+: no hints.
     */
    _getHint(step) {
        if (!step) return '';
        if (this.totalQuestsCompleted < 3) {
            // Beginner hint: describe what to do, not the exact command
            return `\n  💡 Tip: ${step.description}`;
        } else if (this.totalQuestsCompleted < 6) {
            // Intermediate hint: vague
            return `\n  💡 Think about what tool fits this task...`;
        }
        // No hint for experienced players
        return '';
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

        this.totalQuestsCompleted++;

        let rewardMultiplier = 1;
        if (quest.repeatable) {
            const today = new Date().toISOString().slice(0, 10);
            const previous = this.repeatableStats[quest.id];
            const count = previous?.day === today ? previous.count : 0;
            rewardMultiplier = count < 3 ? 1 : count < 6 ? 0.5 : count < 10 ? 0.25 : 0.1;
            this.repeatableStats[quest.id] = { day: today, count: count + 1 };
        }
        const scaled = value => Math.max(0, Math.floor((Number(value) || 0) * rewardMultiplier));
        const result = {
            questId: quest.id,
            questName: quest.name,
            reward: scaled(quest.reward),
            xpReward: scaled(quest.xpReward),
            repReward: scaled(quest.repReward),
            heatGain: Math.floor((quest.detectionRisk || 0) * 0.6),
            category: quest.category,
            rewardMultiplier
        };

        // Clean up network simulation
        if (this.networkSim) {
            this.networkSim.reset();
        }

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

        // Clean up network simulation
        if (this.networkSim) {
            this.networkSim.reset();
        }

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
        return QuestStatusHelper.getStatusText(this);
    }

    /**
     * Detailed quest info for 'stats quest' command.
     */
    getDetailedStatusText() {
        return QuestStatusHelper.getDetailedStatusText(this);
    }

    serialize() {
        return {
            activeQuest: this.activeQuest,
            completedStepIndex: this.completedStepIndex,
            targets: this.targets,
            completedQuests: this.completedQuests,
            failedAttempts: this.failedAttempts,
            totalQuestsCompleted: this.totalQuestsCompleted,
            repeatableStats: this.repeatableStats
        };
    }

    deserialize(data) {
        if (data) {
            this.activeQuest = data.activeQuest || null;
            this.completedStepIndex = data.completedStepIndex ?? -1;
            this.targets = data.targets || {};
            this.completedQuests = data.completedQuests || [];
            this.failedAttempts = data.failedAttempts || {};
            this.totalQuestsCompleted = data.totalQuestsCompleted || 0;
            this.repeatableStats = data.repeatableStats && typeof data.repeatableStats === 'object' ? data.repeatableStats : {};
        }
    }
}
