/**
 * Full Progression Simulation – Economy & Quest Completability Test
 * Simulates a player progressing from Level 1 through all quest tiers.
 * Uses a multi-pass approach: repeatedly scans available quests, buys tools,
 * grinds side jobs when needed, and retries blocked quests after leveling up.
 * 
 * Run with: node test_full_progression.js
 */

// ─── Tool Definitions (mirrors ToolSystem.js) ───────────────────────────
const TOOLS = {
    nmap: { name: 'Nmap Scanner', baseCost: 0, unlockLevel: 1, installed: true, command: 'nmap' },
    hydra: { name: 'Hydra Bruteforcer', baseCost: 0, unlockLevel: 1, installed: true, command: 'bruteforce' },
    vpn: { name: 'VPN Client', baseCost: 0, unlockLevel: 1, installed: true, command: 'vpn-connect' },
    wireshark: { name: 'Wireshark', baseCost: 250, unlockLevel: 1, installed: false, command: 'sniff' },
    tor: { name: 'Tor Router', baseCost: 150, unlockLevel: 1, installed: false, command: 'anonymize' },
    john: { name: 'John the Ripper', baseCost: 300, unlockLevel: 2, installed: false, command: 'crack' },
    aircrack: { name: 'Aircrack-ng', baseCost: 350, unlockLevel: 2, installed: false, command: 'wifi-crack' },
    sqlmap: { name: 'SQLMap', baseCost: 400, unlockLevel: 2, installed: false, command: 'sqlinject' },
    metasploit: { name: 'Metasploit', baseCost: 500, unlockLevel: 3, installed: false, command: 'exploit' },
    burpsuite: { name: 'Burp Suite', baseCost: 600, unlockLevel: 4, installed: false, command: 'webaudit' },
    rootkit: { name: 'Custom Rootkit', baseCost: 800, unlockLevel: 3, installed: false, command: 'implant' },
    crypter: { name: 'File Crypter', baseCost: 450, unlockLevel: 5, installed: false, command: 'encrypt' },
};

// ─── Quest Definitions (mirrors all quest files) ────────────────────────
const QUESTS = [
    // Side Jobs (repeatable)
    { id: 'job01', name: 'Data Entry', difficulty: 0, reward: 50, xpReward: 5, requiredTools: [], steps: 2, repeatable: true },
    { id: 'job02', name: 'Spam Campaign', difficulty: 1, reward: 80, xpReward: 8, requiredTools: [], steps: 2, repeatable: true },
    // Network
    { id: 'net01', name: 'First Blood', difficulty: 1, reward: 200, xpReward: 25, requiredTools: ['nmap'], steps: 5 },
    { id: 'net02', name: 'Café Creeper', difficulty: 1, reward: 250, xpReward: 30, requiredTools: ['nmap'], steps: 5 },
    { id: 'net03', name: 'Printer Pivot', difficulty: 2, reward: 400, xpReward: 45, requiredTools: ['nmap', 'hydra'], steps: 5 },
    { id: 'net04', name: 'Shadow Broker', difficulty: 2, reward: 500, xpReward: 55, requiredTools: ['nmap', 'hydra'], steps: 6 },
    { id: 'net05', name: 'Ghost Protocol', difficulty: 3, reward: 700, xpReward: 70, requiredTools: ['nmap', 'hydra'], steps: 6 },
    // Web
    { id: 'web01', name: 'Forum SQL Dump', difficulty: 2, reward: 350, xpReward: 60, requiredTools: ['nmap', 'sqlmap'], steps: 5 },
    { id: 'web02', name: 'News Site Defacement', difficulty: 3, reward: 350, xpReward: 28, requiredTools: ['nmap', 'burpsuite'], steps: 5 },
    { id: 'web03', name: 'E-Commerce Card Skimmer', difficulty: 3, reward: 500, xpReward: 35, requiredTools: ['nmap', 'sqlmap', 'burpsuite'], steps: 6 },
    { id: 'web04', name: 'API Key Theft', difficulty: 4, reward: 600, xpReward: 40, requiredTools: ['nmap', 'wireshark', 'burpsuite'], steps: 6 },
    { id: 'web05', name: 'Crypto Exchange Breach', difficulty: 4, reward: 800, xpReward: 50, requiredTools: ['nmap', 'burpsuite', 'sqlmap'], steps: 6 },
    // Database
    { id: 'db01', name: 'University Records', difficulty: 3, reward: 450, xpReward: 35, requiredTools: ['nmap', 'hydra', 'sqlmap'], steps: 6 },
    { id: 'db02', name: 'Hospital Patient Data', difficulty: 4, reward: 700, xpReward: 45, requiredTools: ['nmap', 'metasploit', 'sqlmap'], steps: 6 },
    { id: 'db03', name: 'Insurance Company Leak', difficulty: 4, reward: 650, xpReward: 42, requiredTools: ['nmap', 'hydra', 'sqlmap'], steps: 5 },
    { id: 'db04', name: 'Law Firm Confidential', difficulty: 5, reward: 900, xpReward: 55, requiredTools: ['nmap', 'metasploit', 'john', 'crypter'], steps: 7 },
    // Corporate
    { id: 'corp01', name: 'Corporate VPN Breach', difficulty: 4, reward: 750, xpReward: 48, requiredTools: ['nmap', 'metasploit', 'wireshark'], steps: 6 },
    { id: 'corp02', name: 'CEO Email Compromise', difficulty: 5, reward: 1000, xpReward: 60, requiredTools: ['nmap', 'metasploit', 'hydra'], steps: 7 },
    { id: 'corp03', name: 'R&D Server Heist', difficulty: 5, reward: 1200, xpReward: 65, requiredTools: ['nmap', 'metasploit', 'crypter'], steps: 7 },
    { id: 'corp04', name: 'Ransomware Deployment', difficulty: 6, reward: 1800, xpReward: 80, requiredTools: ['nmap', 'metasploit', 'rootkit', 'crypter'], steps: 6 },
    // Government
    { id: 'gov01', name: 'Tax Office Records', difficulty: 5, reward: 1100, xpReward: 60, requiredTools: ['nmap', 'burpsuite', 'sqlmap'], steps: 7 },
    { id: 'gov02', name: 'Surveillance Bypass', difficulty: 6, reward: 1500, xpReward: 75, requiredTools: ['nmap', 'metasploit', 'wireshark'], steps: 7 },
    { id: 'gov03', name: 'Classified Document Leak', difficulty: 7, reward: 2000, xpReward: 90, requiredTools: ['nmap', 'metasploit', 'crypter', 'tor'], steps: 8 },
    { id: 'gov04', name: 'Election System Hack', difficulty: 7, reward: 2500, xpReward: 100, requiredTools: ['nmap', 'metasploit', 'sqlmap', 'burpsuite'], steps: 8 },
    // Military
    { id: 'mil01', name: 'Satellite Uplink Hijack', difficulty: 7, reward: 3000, xpReward: 120, requiredTools: ['nmap', 'metasploit', 'wireshark', 'crypter'], steps: 10 },
    { id: 'mil02', name: 'Drone Control Override', difficulty: 8, reward: 4000, xpReward: 150, requiredTools: ['nmap', 'metasploit', 'wireshark', 'rootkit', 'crypter'], steps: 10 },
    { id: 'mil03', name: 'AI Core Mainframe', difficulty: 8, reward: 5000, xpReward: 200, requiredTools: ['nmap', 'metasploit', 'rootkit', 'crypter', 'john'], steps: 11 },
];

// ─── Player State ────────────────────────────────────────────────────────
let state = {
    credits: 50,
    xp: 0,
    level: 1,
    xpToNext: 100,
    tools: {},
    completedQuests: new Set(),
    totalSpentOnTools: 0,
    totalEarned: 50,
    totalGrinds: 0,
};

for (const [id, t] of Object.entries(TOOLS)) {
    state.tools[id] = t.installed;
}

// ─── Helpers ─────────────────────────────────────────────────────────────
let errors = [];

function log(msg) { console.log(`  ${msg}`); }
function header(msg) { console.log(`\n${'═'.repeat(60)}\n  ${msg}\n${'═'.repeat(60)}`); }

function levelUp() {
    while (state.xp >= state.xpToNext) {
        state.xp -= state.xpToNext;
        state.level++;
        state.xpToNext = Math.floor(state.xpToNext * 1.5);
        log(`🎉 LEVEL UP! → Level ${state.level} (Next: ${state.xpToNext} XP)`);
    }
}

function buyTool(id) {
    const t = TOOLS[id];
    if (state.tools[id]) return true;
    if (state.level < t.unlockLevel) return false;
    if (state.credits < t.baseCost) return false;
    state.credits -= t.baseCost;
    state.totalSpentOnTools += t.baseCost;
    state.tools[id] = true;
    log(`  💰 Bought ${t.name} for ${t.baseCost} CR — Balance: ${state.credits}`);
    return true;
}

function missingTools(quest) {
    return quest.requiredTools.filter(t => !state.tools[t]);
}

function toolsUnlockable(toolIds) {
    // Check if all tools CAN be bought (level-wise)
    return toolIds.every(t => state.level >= TOOLS[t].unlockLevel);
}

function totalToolCost(toolIds) {
    return toolIds.reduce((sum, t) => sum + (state.tools[t] ? 0 : TOOLS[t].baseCost), 0);
}

function questAvailable(quest) {
    return quest.difficulty <= state.level + 1;
}

function grindSideJobs(targetCredits) {
    const sideJob = QUESTS.find(q => q.repeatable && q.difficulty <= state.level);
    if (!sideJob) return false;
    let count = 0;
    while (state.credits < targetCredits && count < 100) {
        state.credits += sideJob.reward;
        state.xp += sideJob.xpReward;
        state.totalEarned += sideJob.reward;
        count++;
        levelUp();
    }
    if (count > 0) {
        state.totalGrinds += count;
        log(`  🔄 Grinded ${count}x "${sideJob.name}" (+${count * sideJob.reward} CR → ${state.credits} CR)`);
    }
    return state.credits >= targetCredits;
}

// ─── MAIN SIMULATION ────────────────────────────────────────────────────
header('FULL PROGRESSION SIMULATION');
log(`Starting: ${state.credits} CR, Level ${state.level}`);
log(`Tools: ${Object.entries(state.tools).filter(([, v]) => v).map(([k]) => k).join(', ')}`);

const nonRepeatable = QUESTS.filter(q => !q.repeatable);
let lastCompleted = -1;
let pass = 0;

// Multi-pass: keep trying until no more quests complete in a pass
while (state.completedQuests.size < nonRepeatable.length && pass < 20) {
    pass++;
    const beforeCount = state.completedQuests.size;

    // Sort available quests by difficulty, then by reward (cheapest tools first)
    const available = nonRepeatable
        .filter(q => !state.completedQuests.has(q.id) && questAvailable(q))
        .sort((a, b) => a.difficulty - b.difficulty || a.reward - b.reward);

    if (available.length === 0) break;

    header(`PASS ${pass} — Level ${state.level}, ${state.credits} CR, ${state.completedQuests.size}/${nonRepeatable.length} done`);

    for (const quest of available) {
        const missing = missingTools(quest);

        if (missing.length > 0) {
            // Check if tools are level-gated
            const levelBlocked = missing.filter(t => state.level < TOOLS[t].unlockLevel);
            if (levelBlocked.length > 0) {
                // Skip for now, will retry in next pass after leveling
                continue;
            }

            // Tools are unlockable, check cost
            const cost = totalToolCost(missing);
            if (state.credits < cost) {
                // Try grinding
                if (!grindSideJobs(cost)) {
                    continue; // Can't afford yet, skip
                }
            }

            // Buy the tools
            for (const toolId of missing) {
                buyTool(toolId);
            }
        }

        // Final check
        if (missingTools(quest).length > 0) continue;

        // Complete the quest
        state.credits += quest.reward;
        state.xp += quest.xpReward;
        state.totalEarned += quest.reward;
        state.completedQuests.add(quest.id);
        log(`  ✅ ${quest.name} (${quest.id}) +${quest.reward} CR, +${quest.xpReward} XP → ${state.credits} CR`);
        levelUp();
    }

    // No progress this pass = stuck
    if (state.completedQuests.size === beforeCount) {
        // Try grinding to level up
        const lowestUncompleted = nonRepeatable
            .filter(q => !state.completedQuests.has(q.id))
            .sort((a, b) => a.difficulty - b.difficulty)[0];

        if (lowestUncompleted) {
            const neededLevel = lowestUncompleted.difficulty - 1;
            if (state.level < neededLevel) {
                log(`  ⏳ Need Level ${neededLevel} for "${lowestUncompleted.name}". Grinding...`);
                let grindLimit = 200;
                while (state.level < neededLevel && grindLimit > 0) {
                    const sideJob = QUESTS.find(q => q.repeatable && q.difficulty <= state.level);
                    if (!sideJob) break;
                    state.credits += sideJob.reward;
                    state.xp += sideJob.xpReward;
                    state.totalEarned += sideJob.reward;
                    state.totalGrinds++;
                    grindLimit--;
                    levelUp();
                }
                if (state.level >= neededLevel) continue; // retry
            }
        }
        break;
    }
}

// ─── REPORT ─────────────────────────────────────────────────────────────
header('RESULTS');

const uncompleted = nonRepeatable.filter(q => !state.completedQuests.has(q.id));

log(`Quests Completed: ${state.completedQuests.size} / ${nonRepeatable.length}`);
log(`Final Level: ${state.level} (XP: ${state.xp}/${state.xpToNext})`);
log(`Final Credits: ${state.credits} CR`);
log(`Total Earned: ${state.totalEarned} CR`);
log(`Total Spent on Tools: ${state.totalSpentOnTools} CR`);
log(`Side Job Grinds: ${state.totalGrinds}`);
log(`Tools Owned: ${Object.entries(state.tools).filter(([, v]) => v).map(([k]) => k).join(', ')}`);

if (uncompleted.length > 0) {
    log(`\n  ❌ UNCOMPLETED QUESTS:`);
    for (const q of uncompleted) {
        const missing = missingTools(q);
        const levelReq = q.difficulty - 1;
        const reasons = [];
        if (state.level < levelReq) reasons.push(`Need Level ${levelReq}+, have ${state.level}`);
        if (missing.length > 0) {
            const blockedTools = missing.filter(t => state.level < TOOLS[t].unlockLevel);
            const affordIssues = missing.filter(t => state.level >= TOOLS[t].unlockLevel && state.credits < TOOLS[t].baseCost);
            if (blockedTools.length > 0) reasons.push(`Tools level-locked: ${blockedTools.join(', ')}`);
            if (affordIssues.length > 0) reasons.push(`Can't afford: ${affordIssues.join(', ')}`);
        }
        log(`    ${q.id}: ${q.name} (Diff ${q.difficulty}) — ${reasons.join('; ') || 'Unknown block'}`);
        errors.push(q.id);
    }
}

// ─── TOOL GATING ANALYSIS ───────────────────────────────────────────────
header('TOOL GATING ANALYSIS');
log('Checking if required tools can be unlocked at each quest difficulty tier:\n');

const tiers = {};
for (const q of nonRepeatable) {
    if (!tiers[q.difficulty]) tiers[q.difficulty] = { quests: [], allTools: new Set() };
    tiers[q.difficulty].quests.push(q);
    q.requiredTools.forEach(t => tiers[q.difficulty].allTools.add(t));
}

for (const [diff, tier] of Object.entries(tiers).sort(([a], [b]) => a - b)) {
    const minLevel = Math.max(1, diff - 1);
    const tools = [...tier.allTools];
    const blocked = tools.filter(t => TOOLS[t].unlockLevel > minLevel);
    const totalCost = tools.reduce((s, t) => s + TOOLS[t].baseCost, 0);

    if (blocked.length > 0) {
        log(`  ⚠  Diff ${diff} (available at Lvl ${minLevel}): needs ${tools.join(', ')} — BLOCKED: ${blocked.map(t => `${t}(Lvl${TOOLS[t].unlockLevel})`).join(', ')}`);
    } else {
        log(`  ✅ Diff ${diff} (available at Lvl ${minLevel}): needs ${tools.join(', ')} — tool cost: ${totalCost} CR`);
    }
}

// ─── FINAL VERDICT ──────────────────────────────────────────────────────
console.log('');
if (errors.length > 0) {
    console.log(`❌ FAILED: ${errors.length} quest(s) could not be completed.`);
    process.exit(1);
} else {
    console.log(`✅ ALL ${nonRepeatable.length} QUESTS COMPLETABLE — No soft-locks detected.`);
    console.log(`   Grind effort: ${state.totalGrinds} side jobs needed across full progression.`);
}
