import { randomIP, randomHash } from './QuestUtils.js';

/**
 * Military Quest Definitions (Difficulty 7-8)
 */
export const MILITARY_QUESTS = [
    {
        id: 'mil01',
        name: 'Satellite Uplink Hijack',
        category: 'military',
        difficulty: 7,
        briefing: 'Hijack a military satellite communication uplink. Intercept and download encrypted transmissions.',
        reward: 3000,
        xpReward: 120,
        repReward: 25,
        detectionRisk: 60,
        requiredTools: ['nmap', 'metasploit', 'wireshark', 'crypter'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'anonymize', argsTemplate: '', description: 'Maximum anonymity required' },
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan satellite ground station' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit ground control' },
            { command: 'sniff', argsTemplate: '', description: 'Intercept satellite comms' },
            { command: 'encrypt', argsTemplate: '', description: 'Encrypt intercepted data' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Exfiltrate transmissions' }
        ]
    },
    {
        id: 'mil02',
        name: 'Drone Control Override',
        category: 'military',
        difficulty: 8,
        briefing: 'Take temporary control of a military surveillance drone\'s video feed. This is the highest-paying contract on the DarkNet.',
        reward: 4000,
        xpReward: 150,
        repReward: 30,
        detectionRisk: 70,
        requiredTools: ['nmap', 'metasploit', 'wireshark', 'rootkit', 'crypter'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'anonymize', argsTemplate: '', description: 'Triple-layer anonymization' },
            { command: 'vpn-connect', argsTemplate: '', description: 'Activate VPN tunnel' },
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Locate drone control server' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit control protocol' },
            { command: 'sniff', argsTemplate: '', description: 'Capture video feed' },
            { command: 'implant', argsTemplate: '{targetIP}', description: 'Install backdoor access' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Download drone footage' }
        ]
    },
    {
        id: 'mil03',
        name: 'AI Core Mainframe',
        category: 'military',
        difficulty: 8,
        briefing: 'The ultimate target: a military AI research mainframe. This will make you a legend on the DarkNet – or get you caught forever.',
        reward: 5000,
        xpReward: 200,
        repReward: 35,
        detectionRisk: 75,
        requiredTools: ['nmap', 'metasploit', 'rootkit', 'crypter', 'john'],
        generateTargets: () => ({ targetIP: randomIP(), targetHash: randomHash() }),
        steps: [
            { command: 'anonymize', argsTemplate: '', description: 'Maximum stealth mode' },
            { command: 'vpn-connect', argsTemplate: '', description: 'Multi-hop VPN chain' },
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan classified network' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit perimeter defense' },
            { command: 'crack', argsTemplate: '{targetHash}', description: 'Crack encryption key' },
            { command: 'implant', argsTemplate: '{targetIP}', description: 'Install persistent rootkit' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Exfiltrate AI model data' },
            { command: 'encrypt', argsTemplate: '', description: 'Encrypt everything' }
        ]
    }
];
