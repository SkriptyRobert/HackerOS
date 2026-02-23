import fs from 'fs';
import path from 'path';
import { UPGRADE_DEFINITIONS } from './src/data/UpgradeData.js';
import { NETWORK_QUESTS } from './src/data/quests/NetworkQuests.js';

console.log('--- HackerOS Economy & Quest Simulation ---');

let credits = 0;
let heat = 0;
let rep = 0;

// Simulate completing first 3 quests
const earlyQuests = NETWORK_QUESTS.slice(0, 3);
console.log('Starting early game with 0 credits.\n');

earlyQuests.forEach(q => {
    console.log(`Doing Quest: ${q.name} (Diff ${q.difficulty})`);
    console.log(`  Reward: +${q.reward} CR, +${q.repReward} Rep, Base Risk: ${q.detectionRisk}%`);
    credits += q.reward;
    rep += q.repReward;
    heat += q.detectionRisk; // Roughly
    console.log(`  Current Funds: ${credits} CR`);
});

console.log('\n--- Evaluating Upgrade Paths ---');

function getCost(upgradeKey, currentLevel) {
    const u = UPGRADE_DEFINITIONS[upgradeKey];
    return Math.floor(u.baseCost * Math.pow(u.costMultiplier, currentLevel * 1.15));
}

// Check if player can afford CPU 1, RAM 1, Network 1
const cpuCost = getCost('cpu', 0);
const ramCost = getCost('ram', 0);
const netCost = getCost('network', 0);

console.log(`Upgrade Costs (Level 1):`);
console.log(`  CPU: ${cpuCost} CR`);
console.log(`  RAM: ${ramCost} CR`);
console.log(`  Network: ${netCost} CR`);
console.log(`  Total: ${cpuCost + ramCost + netCost} CR`);

if (credits >= (cpuCost + ramCost + netCost)) {
    console.log(`\n[SUCCESS] Economy is balanced! Player can afford basic Level 1 upgrades after ${earlyQuests.length} quests.`);
} else {
    console.log(`\n[WARNING] Economy is too tight! Player has ${credits} but needs ${cpuCost + ramCost + netCost}.`);
}

// Next level costs
const cpu2Cost = getCost('cpu', 1);
const ram2Cost = getCost('ram', 1);
const net2Cost = getCost('network', 1);
console.log(`\nUpgrade Costs (Level 2):`);
console.log(`  CPU: ${cpu2Cost} CR`);
console.log(`  RAM: ${ram2Cost} CR`);
console.log(`  Network: ${net2Cost} CR`);
