/**
 * FactionSystem.js
 * Tracks reputation with the game's four main factions.
 * Unlocks perks and specific missions.
 */

export const FACTIONS = {
    UNDERGROUND: 'underground',
    CORPORATE: 'corporate',
    WHISTLEBLOWER: 'whistleblower',
    MILITARY: 'military'
};

export const REP_TIERS = {
    HOSTILE: -50,
    NEUTRAL: 0,
    TRUSTED: 50,
    ALIGNED: 100,
    LEGEND: 200
};

export default class FactionSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.standings = {
            [FACTIONS.UNDERGROUND]: 0,
            [FACTIONS.CORPORATE]: 0,
            [FACTIONS.WHISTLEBLOWER]: 0,
            [FACTIONS.MILITARY]: 0
        };
    }

    getRep(faction) {
        return this.standings[faction] || 0;
    }

    changeRep(faction, amount) {
        if (this.standings[faction] !== undefined) {
            this.standings[faction] += amount;
            this.emitter.emit('rep-changed', { faction, amount, total: this.standings[faction] });
            this._checkTierChange(faction);
        }
    }

    getTier(faction) {
        const rep = this.getRep(faction);
        if (rep >= REP_TIERS.LEGEND) return 'LEGEND';
        if (rep >= REP_TIERS.ALIGNED) return 'ALIGNED';
        if (rep >= REP_TIERS.TRUSTED) return 'TRUSTED';
        if (rep < REP_TIERS.HOSTILE) return 'HOSTILE';
        return 'NEUTRAL';
    }

    _checkTierChange(faction) {
        // Logic to notify player of tier changes could go here
        // For now, we rely on the emitter
    }

    serialize() {
        return this.standings;
    }

    deserialize(data) {
        if (data) {
            this.standings = { ...this.standings, ...data };
        }
    }
}
