
const System = {
    events: { emit: () => { } }
};

// Mock classes
class MockEconomy {
    constructor() { this.credits = 0; }
    addCredits(n) { this.credits += n; }
    spendCredits(n) {
        if (this.credits >= n) { this.credits -= n; return true; }
        return false;
    }
}

class MockReputation {
    constructor() { this.level = 1; this.xp = 0; }
    getLevel() { return this.level; }
    addXP(n) {
        this.xp += n;
        if (this.xp >= this.level * 100) {
            this.level++;
            this.xp = 0;
            console.log(`[LEVEL UP] Now Level ${this.level}`);
        }
    }
}

// Import definitions (we'll just copy critical data structures for standalone test)
const TOOLS = {
    nmap: { baseCost: 0, unlockLevel: 1, installed: true },
    hydra: { baseCost: 0, unlockLevel: 1, installed: true },
    wireshark: { baseCost: 250, unlockLevel: 1, installed: false },
    sqlmap: { baseCost: 400, unlockLevel: 2, installed: false },
    aircrack: { baseCost: 350, unlockLevel: 2, installed: false },
    metasploit: { baseCost: 500, unlockLevel: 3, installed: false },
    burpsuite: { baseCost: 600, unlockLevel: 4, installed: false },
    rootkit: { baseCost: 800, unlockLevel: 3, installed: false } // PATCHED
};

const QUESTS = [
    { id: 'job01', diff: 0, reward: 50, req: [] }, // Data Entry
    { id: 'net01', diff: 1, reward: 150, req: ['nmap', 'hydra'] },
    { id: 'net02', diff: 1, reward: 120, req: ['nmap'] },
    { id: 'net03', diff: 3, reward: 450, req: ['nmap', 'metasploit', 'rootkit'] }, // Smart Home
    { id: 'web01', diff: 2, reward: 350, req: ['nmap', 'sqlmap'] }
];

// Simulation
const economy = new MockEconomy();
const reputation = new MockReputation();
const inventory = { ...TOOLS };

console.log('--- STARTING SIMULATION ---');

// Level 1 logic
console.log(`[Lvl ${reputation.getLevel()}] Grinding Side Jobs...`);
for (let i = 0; i < 5; i++) {
    economy.addCredits(QUESTS[0].reward); // Do Data Entry 5 times
    reputation.addXP(5);
}
console.log(`Credits: ${economy.credits}`);

// Create function to try buying tools
function buyAvailableTools() {
    for (const [id, tool] of Object.entries(inventory)) {
        if (!tool.installed && tool.unlockLevel <= reputation.getLevel()) {
            if (economy.spendCredits(tool.baseCost)) {
                tool.installed = true;
                console.log(`[SHOP] Bought ${id} for ${tool.baseCost}`);
            }
        }
    }
}

// Try quests
function tryQuests() {
    let completed = 0;
    for (const q of QUESTS) {
        if (q.id === 'job01') continue;
        // Check props
        const hasTools = q.req.every(t => inventory[t].installed);
        const levelOk = q.diff <= reputation.getLevel() + 1;

        if (hasTools && levelOk) {
            console.log(`[QUEST] Completing ${q.id}...`);
            economy.addCredits(q.reward);
            reputation.addXP(q.reward / 5); // Approx XP
            completed++;
        } else {
            console.log(`[SKIP] ${q.id} (Missing: ${q.req.filter(t => !inventory[t].installed).join(', ')} or Level ${q.diff})`);
        }
    }
    return completed;
}

// Simulation Loop
for (let turn = 1; turn <= 10; turn++) {
    console.log(`\n--- TURN ${turn} (Lvl ${reputation.getLevel()}, Credits ${economy.credits}) ---`);
    buyAvailableTools();
    tryQuests();

    // Auto-grind side job if poor
    if (economy.credits < 200) {
        console.log('[GRIND] Doing side jobs...');
        economy.addCredits(200);
        reputation.addXP(20);
    }
}

console.log('\n--- END STATUS ---');
console.log(`Level: ${reputation.getLevel()}`);
console.log(`Tools: ${Object.entries(inventory).filter(([k, v]) => v.installed).map(([k]) => k).join(', ')}`);

if (inventory.rootkit.installed && reputation.getLevel() >= 3) {
    console.log('SUCCESS: Rootkit obtained and progression verified.');
} else {
    console.log('FAILURE: Could not obtain rootkit or reach Level 3.');
}
