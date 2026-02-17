/**
 * NPCSystem – Manages NPC state, unread messages, and message generation.
 */
import { NPC_DATA, QUEST_NPC_MAP } from '../data/npcs.js';

export default class NPCSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.unreadMessages = [];       // { npcId, text, timestamp, type }
        this.messageHistory = [];       // All messages (read + unread)
        this.knownNPCs = new Set();     // NPCs the player has interacted with
        this.totalUnread = 0;
    }

    /**
     * Get NPC data by handle.
     */
    getNPC(handle) {
        return NPC_DATA[handle] || null;
    }

    /**
     * Get all known NPC handles.
     */
    getKnownNPCs() {
        return [...this.knownNPCs].map(id => NPC_DATA[id]).filter(Boolean);
    }

    /**
     * Get the NPC associated with a quest category.
     */
    getNPCForQuest(category) {
        const npcId = QUEST_NPC_MAP[category] || 'z3r0c00l';
        return NPC_DATA[npcId];
    }

    /**
     * Get NPC handle for a quest category.
     */
    getNPCHandleForQuest(category) {
        return QUEST_NPC_MAP[category] || 'z3r0c00l';
    }

    /**
     * Send a welcome message when a player first encounters an NPC.
     */
    triggerWelcome(npcId) {
        if (this.knownNPCs.has(npcId)) return;
        this.knownNPCs.add(npcId);
        const npc = NPC_DATA[npcId];
        if (!npc) return;

        const msg = this._pickRandom(npc.messages.welcome);
        this._addMessage(npcId, msg, 'welcome');
    }

    /**
     * Send a quest hint message.
     */
    triggerQuestHint(category) {
        const npcId = this.getNPCHandleForQuest(category);
        const npc = NPC_DATA[npcId];
        if (!npc) return;

        this.knownNPCs.add(npcId);
        const msg = this._pickRandom(npc.messages.questHint);
        this._addMessage(npcId, msg, 'quest-hint');
    }

    /**
     * Send a quest completion message.
     */
    triggerQuestComplete(category) {
        const npcId = this.getNPCHandleForQuest(category);
        const npc = NPC_DATA[npcId];
        if (!npc) return;

        const msg = this._pickRandom(npc.messages.questComplete);
        this._addMessage(npcId, msg, 'quest-complete');
    }

    /**
     * Get a random idle message from any known NPC.
     */
    getIdleMessage() {
        if (this.knownNPCs.size === 0) return null;

        const npcs = [...this.knownNPCs];
        const npcId = npcs[Math.floor(Math.random() * npcs.length)];
        const npc = NPC_DATA[npcId];
        if (!npc) return null;

        const msg = this._pickRandom(npc.messages.idle);
        return { npcId, handle: npc.handle, color: npc.color, text: msg };
    }

    /**
     * Mark all messages as read.
     */
    markAllRead() {
        this.unreadMessages = [];
        this.totalUnread = 0;
        this.emitter.emit('npc-messages-read');
    }

    /**
     * Get unread count for the desktop notification badge.
     */
    getUnreadCount() {
        return this.totalUnread;
    }

    /**
     * Get grouped message history by NPC.
     */
    getGroupedHistory() {
        const groups = {};
        for (const msg of this.messageHistory) {
            if (!groups[msg.npcId]) {
                const npc = NPC_DATA[msg.npcId];
                groups[msg.npcId] = {
                    npc,
                    messages: []
                };
            }
            groups[msg.npcId].messages.push(msg);
        }
        return groups;
    }

    // --- Internal ---

    _addMessage(npcId, text, type) {
        const entry = {
            npcId,
            text,
            type,
            timestamp: Date.now(),
            read: false
        };
        this.messageHistory.push(entry);
        this.unreadMessages.push(entry);
        this.totalUnread++;

        this.emitter.emit('npc-message', {
            npcId,
            handle: NPC_DATA[npcId]?.handle,
            color: NPC_DATA[npcId]?.color,
            text,
            type
        });
    }

    _pickRandom(arr) {
        if (!arr || arr.length === 0) return '';
        return arr[Math.floor(Math.random() * arr.length)];
    }

    serialize() {
        return {
            messageHistory: this.messageHistory.slice(-50), // Keep last 50
            knownNPCs: [...this.knownNPCs],
            totalUnread: this.totalUnread
        };
    }

    deserialize(data) {
        if (!data) return;
        this.messageHistory = data.messageHistory || [];
        this.knownNPCs = new Set(data.knownNPCs || []);
        this.totalUnread = data.totalUnread || 0;
        this.unreadMessages = this.messageHistory.filter(m => !m.read);
    }
}
