import { randomIP, randomSSID } from './QuestUtils.js';

/**
 * Network Quest Definitions (Difficulty 1-3)
 */
export const NETWORK_QUESTS = [
    {
        id: 'net01',
        name: 'Neighborhood Router',
        category: 'network',
        difficulty: 1,
        briefing: 'A client on the DarkNet needs the config file from a residential router. Scan it, crack the login, and pull the config.',
        reward: 150,
        xpReward: 40,
        repReward: 5,
        detectionRisk: 8,
        requiredTools: ['nmap', 'hydra'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan the router for open ports' },
            { command: 'bruteforce', argsTemplate: '{targetIP}', description: 'Brute-force admin credentials' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Download router configuration' }
        ]
    },
    {
        id: 'net02',
        name: 'Coffee Shop WiFi',
        category: 'network',
        difficulty: 1,
        briefing: 'Crack the WiFi password of a local coffee shop. The owner uses WPA2 but with a weak passphrase.',
        reward: 120,
        xpReward: 35,
        repReward: 4,
        detectionRisk: 5,
        requiredTools: ['nmap'],
        generateTargets: () => ({ targetSSID: randomSSID(), targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan the WiFi access point' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Capture handshake data' }
        ]
    },
    {
        id: 'net03',
        name: 'IoT Camera Network',
        category: 'network',
        difficulty: 2,
        briefing: 'An anonymous buyer wants access to a building\'s IP camera network. Default credentials likely still active.',
        reward: 250,
        xpReward: 50,
        repReward: 8,
        detectionRisk: 12,
        requiredTools: ['nmap', 'hydra'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan for IoT devices' },
            { command: 'bruteforce', argsTemplate: '{targetIP}', description: 'Try default credentials' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Extract camera feeds' }
        ]
    },
    {
        id: 'net04',
        name: 'VoIP Server Tap',
        category: 'network',
        difficulty: 2,
        briefing: 'Intercept calls from a small business VoIP server. Sniff the traffic and extract call logs.',
        reward: 300,
        xpReward: 55,
        repReward: 8,
        detectionRisk: 15,
        requiredTools: ['nmap', 'wireshark'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Locate VoIP server' },
            { command: 'sniff', argsTemplate: '', description: 'Capture SIP traffic' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Extract call logs' }
        ]
    },
    {
        id: 'net05',
        name: 'Smart Home Takeover',
        category: 'network',
        difficulty: 3,
        briefing: 'A wealthy target\'s smart home hub has a known exploit. Take control and install a backdoor for monitoring.',
        reward: 450,
        xpReward: 65,
        repReward: 10,
        detectionRisk: 18,
        requiredTools: ['nmap', 'metasploit'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan smart home hub' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Deploy IoT exploit' },
            { command: 'implant', argsTemplate: '{targetIP}', description: 'Install persistent backdoor' }
        ]
    }
];
