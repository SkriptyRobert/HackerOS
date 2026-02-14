import { randomIP, randomURL } from './QuestUtils.js';

/**
 * Web Quest Definitions (Difficulty 2-4)
 */
export const WEB_QUESTS = [
    {
        id: 'web01',
        name: 'Forum SQL Dump',
        category: 'web',
        difficulty: 2,
        briefing: 'A hacker forum is selling user databases. Your client wants you to get it first. The site has a classic SQL injection hole.',
        reward: 350,
        xpReward: 60,
        repReward: 10,
        detectionRisk: 15,
        requiredTools: ['nmap', 'sqlmap'],
        generateTargets: () => ({ targetIP: randomIP(), targetURL: randomURL() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan web server ports' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Exploit SQL injection vulnerability' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Dump user database' }
        ]
    },
    {
        id: 'web02',
        name: 'News Site Defacement',
        category: 'web',
        difficulty: 3,
        briefing: 'A political activist group wants a message posted on a news site. Find the CMS vulnerability and gain access.',
        reward: 350,
        xpReward: 28,
        repReward: 7,
        detectionRisk: 22,
        requiredTools: ['nmap', 'burpsuite'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Scan target web server' },
            { command: 'webaudit', argsTemplate: '{targetIP}', description: 'Find CMS vulnerabilities' },
            { command: 'exploit', argsTemplate: '{targetIP}', description: 'Exploit upload vulnerability' }
        ]
    },
    {
        id: 'web03',
        name: 'E-Commerce Card Skimmer',
        category: 'web',
        difficulty: 3,
        briefing: 'Install a JavaScript skimmer on a small e-commerce checkout page. Client wants card numbers flowing.',
        reward: 500,
        xpReward: 35,
        repReward: 8,
        detectionRisk: 28,
        requiredTools: ['nmap', 'sqlmap', 'burpsuite'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Fingerprint e-commerce platform' },
            { command: 'webaudit', argsTemplate: '{targetIP}', description: 'Find injection point' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Access admin panel via SQLi' },
            { command: 'implant', argsTemplate: '{targetIP}', description: 'Install JS skimmer' }
        ]
    },
    {
        id: 'web04',
        name: 'API Key Theft',
        category: 'web',
        difficulty: 4,
        briefing: 'A SaaS startup has exposed API keys in their test environment. Sniff the traffic and extract the keys.',
        reward: 600,
        xpReward: 40,
        repReward: 10,
        detectionRisk: 25,
        requiredTools: ['nmap', 'wireshark', 'burpsuite'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Discover API endpoints' },
            { command: 'sniff', argsTemplate: '', description: 'Capture API traffic' },
            { command: 'webaudit', argsTemplate: '{targetIP}', description: 'Analyze API for auth flaws' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Extract API keys' }
        ]
    },
    {
        id: 'web05',
        name: 'Crypto Exchange Breach',
        category: 'web',
        difficulty: 4,
        briefing: 'A small crypto exchange has a vulnerable withdrawal endpoint. Exploit it to redirect funds.',
        reward: 800,
        xpReward: 50,
        repReward: 12,
        detectionRisk: 35,
        requiredTools: ['nmap', 'burpsuite', 'sqlmap'],
        generateTargets: () => ({ targetIP: randomIP() }),
        steps: [
            { command: 'nmap', argsTemplate: '{targetIP}', description: 'Map exchange infrastructure' },
            { command: 'webaudit', argsTemplate: '{targetIP}', description: 'Audit withdrawal API' },
            { command: 'sqlinject', argsTemplate: '{targetIP}', description: 'Bypass withdrawal auth' },
            { command: 'download', argsTemplate: '{targetIP}', description: 'Siphon crypto wallets' }
        ]
    }
];
