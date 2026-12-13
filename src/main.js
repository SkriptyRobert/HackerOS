import BootScene from './scenes/BootScene.js';
import DesktopScene from './scenes/DesktopScene.js';
import TerminalScene from './scenes/TerminalScene.js';
import MissionScene from './scenes/MissionScene.js';
import UpgradeScene from './scenes/UpgradeScene.js';
import MessengerScene from './scenes/MessengerScene.js';
import MarketScene from './scenes/MarketScene.js';
import LootSystem from './systems/LootSystem.js';
import EconomySystem from './systems/EconomySystem.js';
import ReputationSystem from './systems/ReputationSystem.js';
import MissionSystem from './systems/MissionSystem.js';
import UpgradeSystem from './systems/UpgradeSystem.js';
import ToolSystem from './systems/ToolSystem.js';
import QuestTracker from './systems/QuestTracker.js';
import DefenseSystem from './systems/DefenseSystem.js';
import NetworkSimulator from './systems/NetworkSimulator.js';
import NPCSystem from './systems/NPCSystem.js';
import SoundManager from './systems/SoundManager.js';
import PerformanceTracker from './systems/PerformanceTracker.js';
import GlobalState from './systems/GlobalState.js';
import FactionSystem from './systems/FactionSystem.js';

// ─── Shared Event Emitter ───────────────────────────────────────
const emitter = new Phaser.Events.EventEmitter();

// ─── Core Systems ───────────────────────────────────────────────
const economy = new EconomySystem(emitter);
const reputation = new ReputationSystem(emitter);
const missions = new MissionSystem(emitter);
const upgrades = new UpgradeSystem(emitter);
const tools = new ToolSystem(emitter);
const questTracker = new QuestTracker(emitter);
const defense = new DefenseSystem(emitter);
const networkSim = new NetworkSimulator();
const npcSystem = new NPCSystem(emitter);
const soundManager = new SoundManager();
const performanceTracker = new PerformanceTracker(emitter);
const globalState = new GlobalState(emitter);
const factionSystem = new FactionSystem(emitter);
const loot = new LootSystem(emitter);

// Link QuestTracker to NetworkSimulator for detective quests
questTracker.networkSim = networkSim;

// Wire NPC messages to quest lifecycle events
emitter.on('quest-accepted', ({ quest }) => {
    const npcId = npcSystem.getNPCHandleForQuest(quest.category);
    npcSystem.triggerWelcome(npcId);
    npcSystem.triggerQuestHint(quest.category);
});
emitter.on('quest-completed', ({ category }) => {
    npcSystem.triggerQuestComplete(category);
});

// ─── Save / Load ────────────────────────────────────────────────
const SAVE_KEY = 'hackeros-save-v3';

function saveGame() {
    try {
        const data = {
            saveVersion: 2,
            economy: economy.serialize(),
            reputation: reputation.serialize(),
            missions: missions.serialize(),
            upgrades: upgrades.serialize(),
            tools: tools.serialize(),
            questTracker: questTracker.serialize(),
            defense: defense.serialize(),
            networkSim: networkSim.serialize(),
            npcSystem: npcSystem.serialize(),
            globalState: globalState.serialize(),
            factionSystem: factionSystem.serialize(),
            loot: loot.serialize(),
            performanceTracker: performanceTracker.serialize(),
            savedAt: Date.now()
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('Save failed:', e);
    }
}

function logCriticalError(msg, error = null) {
    console.error(msg, error);
    try {
        const existing = JSON.parse(localStorage.getItem('hackeros_crashes') || '[]');
        existing.push({
            msg,
            error: error ? (error.stack || error.toString()) : 'N/A',
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('hackeros_crashes', JSON.stringify(existing.slice(-10)));
    } catch (e) { /* ignore */ }
}

// Global flag to track reset status before game init
window.HackerOS_ResetReason = null;

function loadGame() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const data = JSON.parse(raw);

        // Version check – reject incompatible saves
        if (data.saveVersion && data.saveVersion > 2) {
            const msg = `Save version mismatch (v${data.saveVersion} > v2)`;
            logCriticalError(msg);
            localStorage.removeItem(SAVE_KEY);
            window.HackerOS_ResetReason = msg;
            return false;
        }

        // Basic integrity: economy must have valid credits
        if (data.economy && typeof data.economy.credits !== 'number') {
            const msg = 'Corrupt save data (invalid credits)';
            logCriticalError(msg);
            localStorage.removeItem(SAVE_KEY);
            window.HackerOS_ResetReason = msg;
            return false;
        }

        // Safe per-system deserialization with individual try/catch
        const systems = [
            ['economy', economy, data.economy],
            ['reputation', reputation, data.reputation],
            ['missions', missions, data.missions],
            ['upgrades', upgrades, data.upgrades],
            ['tools', tools, data.tools],
            ['questTracker', questTracker, data.questTracker],
            ['defense', defense, data.defense],
            ['networkSim', networkSim, data.networkSim],
            ['npcSystem', npcSystem, data.npcSystem],
            ['globalState', globalState, data.globalState],
            ['factionSystem', factionSystem, data.factionSystem],
            ['loot', loot, data.loot],
            ['performanceTracker', performanceTracker, data.performanceTracker]
        ];

        for (const [name, system, savedData] of systems) {
            if (savedData) {
                try {
                    system.deserialize(savedData);
                } catch (e) {
                    // Log but don't wipe for partial failure? 
                    // decided to warn only, as defaults will pick up
                    console.warn(`[HackerOS] ${name} load failed, using defaults:`, e);
                }
            }
        }

        // Validate quest integrity against network state
        if (questTracker.activeQuest && networkSim.activeNetwork) {
            const targetIP = questTracker.targets?.targetIP;
            const networkTarget = networkSim.activeNetwork.targetHost?.ip;
            if (targetIP && networkTarget && targetIP !== networkTarget) {
                console.warn('[HackerOS] Quest-network mismatch, clearing quest');
                questTracker.activeQuest = null;
                questTracker.completedStepIndex = -1;
                questTracker.targets = {};
            }
        }

        console.log('[HackerOS v3] Save loaded successfully');
        return true;
    } catch (e) {
        const msg = `Load failed: ${e.message}`;
        logCriticalError(msg, e);
        localStorage.removeItem(SAVE_KEY);
        window.HackerOS_ResetReason = msg;
        return false;
    }
}

// Attempt to load existing save
loadGame();

// ─── Phaser Game Config ─────────────────────────────────────────
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: document.body,
    backgroundColor: '#0a0a0a',
    disableVisibilityChange: true,
    autoFocus: true,
    scene: [BootScene, DesktopScene, TerminalScene, MissionScene, UpgradeScene, MessengerScene, MarketScene],
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    },
    input: {
        keyboard: true
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

const game = new Phaser.Game(config);

// ─── Register systems on the game registry ──────────────────────
game.registry.set('systems', {
    economy,
    reputation,
    missions,
    upgrades,
    tools,
    questTracker,
    defense,
    networkSim,
    npcSystem,
    globalState,
    factionSystem,
    loot,
    soundManager,
    performanceTracker,
    emitter
});

game.registry.set('saveManager', saveGame);

// ─── Background Music / Sound Manager ──────────────────────────
let soundStarted = false;

function startSound() {
    if (soundStarted) return;
    soundStarted = true;
    soundManager.init();
    soundManager.playSceneAmbient('desktop');
    console.log('[HackerOS v3] Sound system initialized');
}

// Start sound on first user interaction
document.addEventListener('pointerdown', startSound, { once: true });
document.addEventListener('keydown', startSound, { once: true });

// ─── Global Event Listeners & Error Handling ─────────────────────

// 1. Listen for save requests from scenes (e.g., TerminalScene)
game.registry.events.on('save-game', () => {
    console.log('[HackerOS] Save requested via event');
    saveGame();
});

// 2. Auto-save on visibility change (tab switch/minimize)
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        console.log('[HackerOS] App hidden, auto-saving...');
        saveGame();
    }
});

// 3. Global Error Handler to catch "instability"
window.onerror = function (msg, url, lineNo, columnNo, error) {
    const errorLog = {
        msg,
        url,
        lineNo,
        columnNo,
        error: error ? error.stack : 'No stack trace',
        timestamp: new Date().toISOString()
    };

    console.error('[HackerOS CRITICAL]', errorLog);

    // Try to save specific crash info to localStorage for next boot
    try {
        const existingCrashes = JSON.parse(localStorage.getItem('hackeros_crashes') || '[]');
        existingCrashes.push(errorLog);
        localStorage.setItem('hackeros_crashes', JSON.stringify(existingCrashes.slice(-10))); // Keep last 10
    } catch (e) {
        console.error('Failed to log crash to storage', e);
    }

    return true; // Prevent default error handling which could cause page reload
};

// 4. Catch unhandled Promise rejections (e.g., async errors in systems)
window.onunhandledrejection = function (event) {
    const errorLog = {
        msg: 'Unhandled Promise rejection',
        reason: event.reason ? (event.reason.stack || String(event.reason)) : 'Unknown',
        timestamp: new Date().toISOString()
    };
    console.error('[HackerOS CRITICAL] Promise rejection:', errorLog);
    try {
        const existing = JSON.parse(localStorage.getItem('hackeros_crashes') || '[]');
        existing.push(errorLog);
        localStorage.setItem('hackeros_crashes', JSON.stringify(existing.slice(-10)));
    } catch (e) { /* ignore */ }
    event.preventDefault(); // Prevent default handling
};

console.log('[HackerOS v3] System initialized and monitoring.');
