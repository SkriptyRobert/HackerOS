/**
 * Stolen data inventory and dark-market payouts.
 */
export default class LootSystem {
    constructor(emitter) {
        this.emitter = emitter;
        this.items = [];
        this.soldTotal = 0;
    }

    addItem(partial) {
        const item = {
            id: `loot-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
            name: partial.name || 'unknown dump',
            type: partial.type || 'data',
            value: Math.max(1, Math.floor(partial.value || 10)),
            source: partial.source || 'unknown host',
            quality: partial.quality || 'raw',
            at: Date.now()
        };
        this.items.push(item);
        this.emitter.emit('loot-added', item);
        return item;
    }

    getItems() {
        return this.items;
    }

    getCount() {
        return this.items.length;
    }

    getStashValue() {
        return this.items.reduce((sum, item) => sum + item.value, 0);
    }

    sell(id, economy, marketMult = 1) {
        const idx = this.items.findIndex(item => item.id === id);
        if (idx < 0) return null;
        const item = this.items[idx];
        const payout = Math.max(1, Math.floor(item.value * marketMult));
        this.items.splice(idx, 1);
        this.soldTotal += payout;
        economy.addCredits(payout);
        this.emitter.emit('loot-sold', { item, payout });
        return { item, payout };
    }

    sellAll(economy, marketMult = 1) {
        if (this.items.length === 0) return { count: 0, payout: 0 };
        let payout = 0;
        const count = this.items.length;
        this.items.forEach(item => {
            payout += Math.max(1, Math.floor(item.value * marketMult));
        });
        this.items = [];
        this.soldTotal += payout;
        economy.addCredits(payout);
        this.emitter.emit('loot-sold-all', { count, payout });
        return { count, payout };
    }

    serialize() {
        return {
            items: this.items,
            soldTotal: this.soldTotal
        };
    }

    deserialize(data) {
        if (!data) return;
        this.items = Array.isArray(data.items) ? data.items : [];
        this.soldTotal = data.soldTotal || 0;
    }
}
