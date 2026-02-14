import { randomIP, randomHash } from './QuestUtils.js';

/**
 * Corporate Quest Definitions (Difficulty 4-6)
 */
export const CORPORATE_QUESTS = [
    {
        id: 'corp01',
        name: 'Corporate VPN Breach',
        category: 'corporate',
        difficulty: 4,
        briefing: 'A competitor wants internal emails from MegaCorp. Their VPN endpoint has a known CVE.',
        reward: 750,
        xpReward: 48,
        repReward: 10,
        detectionRisk: 30,
        requiredTools: ['nmap', 'metasploit', 'wireshark'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan VPN gateway' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit VPN vulnerability' },
            { command: 'sniff', argsTemplate: '', description: 'Intercept internal traffic' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Extract email archives' }
        ]
    },
    {
        id: 'corp02',
        name: 'CEO Email Compromise',
        category: 'corporate',
        difficulty: 5,
        briefing: 'Gain access to the CEO\'s email. The mail server runs on an outdated Exchange version.',
        reward: 1000,
        xpReward: 60,
        repReward: 14,
        detectionRisk: 38,
        requiredTools: ['nmap', 'metasploit', 'hydra'],
        generateTargets: () => ({ targetIP: randomIP(), targetHash: randomHash() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Find mail server' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit Exchange CVE' },
            { command: 'bruteforce', argsTemplate: '{targetIP}', description: 'Crack CEO account' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Download email inbox' }
        ]
    },
    {
        id: 'corp03',
        name: 'R&D Server Heist',
        category: 'corporate',
        difficulty: 5,
        briefing: 'Steal research data from a tech company\'s R&D server. Industrial espionage pays well.',
        reward: 1200,
        xpReward: 65,
        repReward: 15,
        detectionRisk: 40,
        requiredTools: ['nmap', 'metasploit', 'crypter'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Map internal network' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Pivot through DMZ' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Copy R&D documents' },
            { command: 'encrypt', argsTemplate: '', description: 'Encrypt stolen data for transfer' }
        ]
    },
    {
        id: 'corp04',
        name: 'Ransomware Deployment',
        category: 'corporate',
        difficulty: 6,
        briefing: 'Deploy ransomware on a logistics company\'s network. The client provides the payload – you just need to deliver it.',
        reward: 1800,
        xpReward: 80,
        repReward: 18,
        detectionRisk: 50,
        requiredTools: ['nmap', 'metasploit', 'rootkit', 'crypter'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan logistics network' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Gain initial access' },
            { command: 'encrypt', argsTemplate: '', description: 'Prepare ransomware payload' },
            { command: 'implant', argsTemplate: '{targetIP}', description: 'Deploy ransomware' }
        ]
    }
];
