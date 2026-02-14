import { randomIP, randomHash } from './QuestUtils.js';

/**
 * Database Quest Definitions (Difficulty 3-5)
 */
export const DATABASE_QUESTS = [
    {
        id: 'db01',
        name: 'University Records',
        category: 'database',
        difficulty: 3,
        briefing: 'A student is paying big money to have their grades changed. Access the university database and modify records.',
        reward: 450,
        xpReward: 35,
        repReward: 8,
        detectionRisk: 20,
        requiredTools: ['nmap', 'hydra', 'sqlmap'],
        generateTargets: () => ({ targetIP: randomIP(), targetHash: randomHash() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan university network' },
            { command: 'bruteforce', argsTemplate: '{targetIP}', description: 'Crack SSH credentials' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Access student database' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Modify and extract records' }
        ]
    },
    {
        id: 'db02',
        name: 'Hospital Patient Data',
        category: 'database',
        difficulty: 4,
        briefing: 'Medical records are worth a fortune on the DarkNet. A hospital server has outdated security patches.',
        reward: 700,
        xpReward: 45,
        repReward: 10,
        detectionRisk: 30,
        requiredTools: ['nmap', 'metasploit', 'sqlmap'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan hospital network' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit legacy server' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Query patient database' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Exfiltrate patient records' }
        ]
    },
    {
        id: 'db03',
        name: 'Insurance Company Leak',
        category: 'database',
        difficulty: 4,
        briefing: 'Extract policy holder data from an insurance company. They store everything in plain text.',
        reward: 650,
        xpReward: 42,
        repReward: 9,
        detectionRisk: 28,
        requiredTools: ['nmap', 'hydra', 'sqlmap'],
        generateTargets: () => ({ targetIP: randomIP(), targetHash: randomHash() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Find database server' },
            { command: 'bruteforce', argsTemplate: '{targetIP}', description: 'Crack admin login' },
            { command: 'crack', argsTemplate: '{targetHash}', description: 'Crack password hash' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Download policy data' }
        ]
    },
    {
        id: 'db04',
        name: 'Law Firm Confidential',
        category: 'database',
        difficulty: 5,
        briefing: 'A rival firm is paying for case files. The target uses encrypted storage but weak network security.',
        reward: 900,
        xpReward: 55,
        repReward: 12,
        detectionRisk: 35,
        requiredTools: ['nmap', 'metasploit', 'john', 'crypter'],
        generateTargets: () => ({ targetIP: randomIP(), targetHash: randomHash() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Map law firm network' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit file server' },
            { command: 'crack', argsTemplate: '{targetHash}', description: 'Crack encryption key' },
            { command: 'encrypt', argsTemplate: '', description: 'Re-encrypt exfiltrated data' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Transfer case files' }
        ]
    }
];
