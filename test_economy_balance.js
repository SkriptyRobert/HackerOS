/**
 * Economy Balance Simulation
 * Verifies that a player can progress from Level 1 to Level 2 without getting soft-locked.
 * Run with: node test_economy_balance.js
 */

const TOOLS = {
    nmap: { baseCost: 0, unlockLevel: 1, installed: true },
    hydra: { baseCost: 0, unlockLevel: 1, installed: true }, // CHANGED: Free & Installed
    vpn: { baseCost: 0, unlockLevel: 1, installed: true },
    wireshark: { baseCost: 250, unlockLevel: 1, installed: false }, // CHANGED: Unlock Lvl 1
    tor: { baseCost: 150, unlockLevel: 1, installed: false },      // CHANGED: Unlock Lvl 1
    john: { baseCost: 300, unlockLevel: 2, installed: false },
    aircrack: { baseCost: 350, unlockLevel: 2, installed: false }
};

const QUESTS = [
    { id: 'net01', difficulty: 1, tools: ['nmap', 'hydra'], reward: 150, xp: 40 }, // CHANGED: +Rewards
    { id: 'net02', difficulty: 1, tools: ['nmap'], reward: 120, xp: 35 },          // CHANGED: +Rewards
    { id: 'net03', difficulty: 2, tools: ['nmap', 'hydra'], reward: 250, xp: 50 },
    { id: 'net04', difficulty: 2, tools: ['nmap', 'wireshark'], reward: 300, xp: 55 }
];

let state = {
    credits: 50,
    xp: 0,
    level: 1,
    xpToNext: 100,
    tools: { nmap: true, hydra: true, vpn: true }
};

function log(msg) { console.log(`[SIM] ${msg}`); }

function levelUp() {
    if (state.xp >= state.xpToNext) {
        state.xp -= state.xpToNext;
        state.level++;
        state.xpToNext = Math.floor(state.xpToNext * 1.5);
        log(`🎉 LEVEL UP! Now Level ${state.level}. XP to next: ${state.xpToNext}`);
    }
}

function buyTool(id) {
    const t = TOOLS[id];
    if (state.credits >= t.baseCost && state.level >= t.unlockLevel) {
        state.credits -= t.baseCost;
        state.tools[id] = true;
        log(`💰 Bought ${id} for ${t.baseCost}. Credits: ${state.credits}`);
        return true;
    }
    return false;
}

function canDoQuest(q) {
    if (q.difficulty > state.level + 1) return false;
    for (const t of q.tools) {
        if (!state.tools[t]) return false;
    }
    return true;
}

log('--- STARTING SIMULATION ---');
log(`Start: Credits: ${state.credits}, XP: ${state.xp}, Level: ${state.level}`);

// Step 1: Net01
if (canDoQuest(QUESTS[0])) {
    state.credits += QUESTS[0].reward;
    state.xp += QUESTS[0].xp;
    log(`✅ Completed net01. Credits: ${state.credits}, XP: ${state.xp}`);
    levelUp();
} else {
    log('❌ FAILED: Cannot do net01!');
}

// Step 2: Net02
if (canDoQuest(QUESTS[1])) {
    state.credits += QUESTS[1].reward;
    state.xp += QUESTS[1].xp;
    log(`✅ Completed net02. Credits: ${state.credits}, XP: ${state.xp}`);
    levelUp();
} else {
    log('❌ FAILED: Cannot do net02!');
}

// Check Level 2 progress
if (state.xp + QUESTS[2].xp >= state.xpToNext) {
    // If close to leveling, do net03
}

// Step 3: Net03 (Diff 2)
if (canDoQuest(QUESTS[2])) {
    state.credits += QUESTS[2].reward;
    state.xp += QUESTS[2].xp;
    log(`✅ Completed net03. Credits: ${state.credits}, XP: ${state.xp}`);
    levelUp();
} else {
    log('❌ FAILED: Cannot do net03!');
}

// Check if we can buy Wireshark for Net04
if (!state.tools.wireshark) {
    if (buyTool('wireshark')) {
        // Bought check
    } else {
        log(`⚠ Could not buy wireshark yet (Need 250, Have ${state.credits}, Lvl ${state.level}/1)`);
    }
}

// Step 4: Net04
if (canDoQuest(QUESTS[3])) {
    state.credits += QUESTS[3].reward;
    state.xp += QUESTS[3].xp;
    log(`✅ Completed net04. Credits: ${state.credits}, XP: ${state.xp}`);
    levelUp();
} else {
    log('❌ FAILED: Cannot do net04! (Likely missing wireshark)');
}

if (state.level >= 2) {
    log('🚀 SUCCESS: Reached Level 2!');
} else {
    log('💀 FAILURE: Stuck at Level 1.');
}
