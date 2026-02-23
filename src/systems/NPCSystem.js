/**
 * NPCSystem (v2.0)
 * Handles NPC interactions, mood states, and faction-based responses.
 */
import { NPC_DATA, QUEST_NPC_MAP } from '../data/npcs.js';
import { FACTIONS, REP_TIERS } from './FactionSystem.js';

export default class NPCSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.activeNPC = null;
        this.npcStates = {}; // { handle: { unlocked: bool, met: bool, mood: 'neutral' } }
        this.messageHistory = [];
        this.unreadMessages = [];
        this.totalUnread = 0;

        // Initialize states
        Object.keys(NPC_DATA).forEach(handle => {
            this.npcStates[handle] = {
                unlocked: handle === 'z3r0c00l', // Mentor always unlocked
                met: false,
                mood: 'neutral'
            };
        });
    }

    /**
     * Get the NPC handle associated with a quest category.
     */
    getNPCHandleForQuest(category) {
        return QUEST_NPC_MAP[category] || 'z3r0c00l';
    }

    /**
     * Update NPC mood based on faction reputation.
     */
    updateMoods(factionSystem) {
        Object.keys(NPC_DATA).forEach(handle => {
            const npc = NPC_DATA[handle];
            const state = this.npcStates[handle];

            if (npc.faction) {
                const rep = factionSystem.getRep(npc.faction);
                if (rep >= 100) state.mood = 'hero';
                else if (rep >= 50) state.mood = 'friendly';
                else if (rep <= -50) state.mood = 'hostile';
                else state.mood = 'neutral';
            }
        });
    }

    /**
     * Trigger the "Welcome" message sequence for an NPC.
     * Checks if the player has met them before.
     */
    triggerWelcome(handle) {
        const npc = NPC_DATA[handle];
        const state = this.npcStates[handle];

        if (!npc) return;

        this.activeNPC = handle;
        state.unlocked = true;

        if (!state.met) {
            state.met = true;
            this.emitMessage(handle, npc.messages.welcome, 'welcome');
        } else {
            // Contextual greeting based on mood
            let greeting = npc.messages.idle;
            if (state.mood === 'hostile') {
                greeting = [`I shouldn't be talking to you. Make it quick.`];
            } else if (state.mood === 'hero') {
                greeting = [`Honor to work with you again, legend.`];
            }
            this.emitMessage(handle, greeting, 'idle');
        }
    }

    triggerQuestHint(category) {
        const handle = this.getNPCHandleForQuest(category);
        const npc = NPC_DATA[handle];
        if (npc) {
            this.emitMessage(handle, npc.messages.questHint, 'hint');
        }
    }

    triggerQuestComplete(category) {
        const handle = this.getNPCHandleForQuest(category);
        const npc = NPC_DATA[handle];
        if (npc) {
            // 10% chance for a "Mood" bonus comment if high rep
            this.emitMessage(handle, npc.messages.questComplete, 'complete');
        }
    }

    /**
     * Emit a message event for the UI to handle.
     */
    emitMessage(handle, messages, type) {
        if (!messages || messages.length === 0) {
            // If it's a string, wrap it in array
            if (typeof messages === 'string') messages = [messages];
            else return;
        }

        // Pick a random message from the array
        const text = messages[Math.floor(Math.random() * messages.length)];
        const npc = NPC_DATA[handle];
        const state = this.npcStates[handle];

        const msgData = {
            handle: npc.handle,
            avatar: npc.avatar,
            color: npc.themeColor,
            text: text,
            type: type,
            mood: state ? state.mood : 'neutral',
            timestamp: Date.now()
        };

        this.messageHistory.push(msgData);
        this.unreadMessages.push(msgData);
        this.totalUnread++;

        this.emitter.emit('npc-message', msgData);
    }

    getUnreadCount() {
        return this.totalUnread;
    }

    markAllRead() {
        this.unreadMessages = [];
        this.totalUnread = 0;
        this.emitter.emit('npc-messages-read');
    }

    /**
     * Get NPC data by handle.
     */
    getNPC(handle) {
        return NPC_DATA[handle] || null;
    }

    /**
     * Get grouped message history by NPC.
     * Used by MessengerScene.
     */
    getGroupedHistory() {
        const groups = {};
        for (const msg of this.messageHistory) {
            // Ensure handle exists (older saves might store only handle, new ones msg.handle)
            const handle = msg.handle || msg.npcId;
            if (!handle) continue;

            if (!groups[handle]) {
                const npc = NPC_DATA[handle];
                if (npc) {
                    groups[handle] = {
                        npc,
                        messages: []
                    };
                }
            }
            if (groups[handle]) {
                groups[handle].messages.push(msg);
            }
        }
        return groups;
    }

    serialize() {
        return {
            npcStates: this.npcStates,
            messageHistory: this.messageHistory.slice(-50),
            totalUnread: this.totalUnread
        };
    }

    deserialize(data) {
        if (data) {
            this.npcStates = { ...this.npcStates, ...(data.npcStates || {}) };
            this.messageHistory = data.messageHistory || [];
            this.totalUnread = data.totalUnread || 0;
        }
    }
}
