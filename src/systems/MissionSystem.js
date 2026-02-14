/**
 * MissionSystem v2 – now delegates to QuestTracker for multi-step quests.
 * Kept for backward compatibility and high-level quest operations.
 */
export default class MissionSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.completedMissions = [];
    }

    /**
     * Legacy compatibility – returns basic mission list
     */
    getAvailableMissions(playerLevel) {
        // Delegate to QuestTracker for quest-based missions
        return [];
    }

    /**
     * Calculate success chance for a quest (used when all steps are completed)
     */
    calculateSuccessChance(quest, playerStats) {
        const { level, riskReduction } = playerStats;
        const levelBonus = (level - quest.difficulty) * 5;
        return Math.min(95, Math.max(30, 65 + levelBonus + riskReduction));
    }

    /**
     * Roll for mission success after all quest steps are completed
     */
    rollSuccess(successChance) {
        return Math.random() * 100 <= successChance;
    }

    getMissionDuration(mission, speedBonus) {
        const baseDuration = mission.duration || 5000;
        return Math.max(2000, baseDuration * (1 - speedBonus));
    }

    serialize() {
        return { completedMissions: this.completedMissions };
    }

    deserialize(data) {
        if (data) {
            this.completedMissions = data.completedMissions || [];
        }
    }
}
