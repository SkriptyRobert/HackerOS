import { randomIP } from './QuestUtils.js';

/**
 * Government Quest Definitions (Difficulty 5-7)
 */
export const GOVERNMENT_QUESTS = [
    {
        id: 'gov01',
        name: 'Tax Office Records',
        category: 'government',
        difficulty: 5,
        briefing: 'A wealthy client needs their tax records deleted. The government portal has a web application vulnerability.',
        reward: 1100,
        xpReward: 60,
        repReward: 14,
        detectionRisk: 40,
        requiredTools: ['nmap', 'burpsuite', 'sqlmap'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan government portal' },
            { command: 'webaudit', argsTemplate: '{targetIP}', description: 'Find web vulnerabilities' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Access tax database' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Delete and extract records' }
        ]
    },
    {
        id: 'gov02',
        name: 'Surveillance Bypass',
        category: 'government',
        difficulty: 6,
        briefing: 'A journalist needs surveillance camera footage deleted from a government facility. The CCTV system is networked.',
        reward: 1500,
        xpReward: 75,
        repReward: 16,
        detectionRisk: 45,
        requiredTools: ['nmap', 'metasploit', 'wireshark'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Map CCTV network' },
            { command: 'sniff', argsTemplate: '', description: 'Intercept camera feeds' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit NVR system' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Delete footage archives' }
        ]
    },
    {
        id: 'gov03',
        name: 'Classified Document Leak',
        category: 'government',
        difficulty: 7,
        briefing: 'A whistleblower wants classified documents from a government intranet. Maximum stealth required.',
        reward: 2000,
        xpReward: 90,
        repReward: 20,
        detectionRisk: 55,
        requiredTools: ['nmap', 'metasploit', 'crypter', 'tor'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'anonymize', argsTemplate: '', description: 'Route through Tor network' },
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan government intranet' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit classified server' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Exfiltrate documents' },
            { command: 'encrypt', argsTemplate: '', description: 'Encrypt before delivery' }
        ]
    },
    {
        id: 'gov04',
        name: 'Election System Hack',
        category: 'government',
        difficulty: 7,
        briefing: 'A foreign entity wants proof-of-concept access to a county election system. No data modification – just proof of access.',
        reward: 2500,
        xpReward: 100,
        repReward: 22,
        detectionRisk: 60,
        requiredTools: ['nmap', 'metasploit', 'sqlmap', 'burpsuite'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan election infrastructure' },
            { command: 'webaudit', argsTemplate: '{targetIP}', description: 'Find web panel flaws' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Access voter database' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Gain admin access' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Screenshot as proof' }
        ]
    }
];
