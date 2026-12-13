/**
 * Web Quest Definitions (Difficulty 2-4)
 * Detective-style: scan → nmap → connect → webaudit/sqlinject → exfiltrate
 */
export const WEB_QUESTS = [
    {
        id: 'web01',
        name: 'Forum SQL Dump',
        category: 'web',
        difficulty: 2,
        briefing: 'A hacker forum is selling user databases. Your client wants you to get it first. Intel says the site runs on a 10.0.x.x corporate network. Find the web server, audit it for SQL injection, and dump the database.',
        reward: 350,
        xpReward: 120,
        repReward: 10,
        detectionRisk: 15,
        requiredTools: ['nmap', 'sqlmap'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'forum-db', vulnPort: 3306, vulnService: 'mysql' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the forum\'s network for hosts', validation: 'subnet' },
            { command: 'nmap', description: 'Port-scan the database server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the database host', validation: 'target-ip' },
            { command: 'sqlinject', description: 'Exploit SQL injection vulnerability', validation: 'any' },
            { command: 'download', argsTemplate: 'userdb.sql', description: 'Dump the user database', validation: 'any' }
        ]
    },
    {
        id: 'web02',
        name: 'News Site Defacement',
        category: 'web',
        difficulty: 3,
        briefing: 'A political activist group wants a message posted on a news site. The CMS is on a 172.16.x.x network. Find the web server, audit it for upload vulnerabilities, and gain admin access.',
        reward: 350,
        xpReward: 180,
        repReward: 7,
        detectionRisk: 22,
        requiredTools: ['nmap', 'burpsuite'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'cms-prod', vulnPort: 80, vulnService: 'http' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Discover hosts on the news network', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the CMS server ports', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the CMS server', validation: 'target-ip' },
            { command: 'webaudit', description: 'Audit web app for upload vulnerabilities', validation: 'any' },
            { command: 'exploit', description: 'Exploit the CMS upload flaw', validation: 'any' }
        ]
    },
    {
        id: 'web03',
        name: 'E-Commerce Card Skimmer',
        category: 'web',
        difficulty: 3,
        briefing: 'Install a JavaScript skimmer on a small e-commerce checkout page. Client wants card numbers flowing. The shop runs on a 10.10.x.x infrastructure. Find the web server, chain SQLi into admin access, then implant the skimmer.',
        reward: 500,
        xpReward: 180,
        repReward: 8,
        detectionRisk: 28,
        requiredTools: ['nmap', 'sqlmap', 'burpsuite'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'shop-web', vulnPort: 443, vulnService: 'https' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the e-commerce network', validation: 'subnet' },
            { command: 'nmap', description: 'Fingerprint the web server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the shop server', validation: 'target-ip' },
            { command: 'webaudit', description: 'Find injection point in checkout', validation: 'any' },
            { command: 'sqlinject', description: 'SQLi into admin panel', validation: 'any' },
            { command: 'implant', argsTemplate: 'skimmer.js', description: 'Install JS card skimmer', validation: 'any' }
        ]
    },
    {
        id: 'web04',
        name: 'API Key Theft',
        category: 'web',
        difficulty: 4,
        briefing: 'A SaaS startup has exposed API keys in their test environment. Their dev infrastructure sits on 192.168.x.x. Scan the network, sniff traffic for tokens, then extract the keys from their API endpoint.',
        reward: 600,
        xpReward: 250,
        repReward: 10,
        detectionRisk: 25,
        requiredTools: ['nmap', 'wireshark', 'burpsuite'],
        networkEnv: 'datacenter',
        targetHint: { hostname: 'api-staging', vulnPort: 8443, vulnService: 'https' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Discover the staging environment', validation: 'subnet' },
            { command: 'nmap', description: 'Map API endpoints on the server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the staging server', validation: 'target-ip' },
            { command: 'sniff', description: 'Capture API traffic for auth tokens', validation: 'none' },
            { command: 'webaudit', description: 'Analyze API for auth bypass flaws', validation: 'any' },
            { command: 'download', argsTemplate: 'api-keys.json', description: 'Extract the API keys', validation: 'any' }
        ]
    },
    {
        id: 'web05',
        name: 'Crypto Exchange Breach',
        category: 'web',
        difficulty: 4,
        briefing: 'A small crypto exchange has a vulnerable withdrawal endpoint. The exchange infrastructure runs on 10.0.x.x. Audit the withdrawal API, bypass authentication, and redirect funds to our wallet.',
        reward: 800,
        xpReward: 250,
        repReward: 12,
        detectionRisk: 35,
        requiredTools: ['nmap', 'burpsuite', 'sqlmap'],
        networkEnv: 'datacenter',
        targetHint: { hostname: 'exchange-api', vulnPort: 443, vulnService: 'https' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the exchange infrastructure', validation: 'subnet' },
            { command: 'nmap', description: 'Map the exchange API server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the API backend', validation: 'target-ip' },
            { command: 'webaudit', description: 'Audit withdrawal endpoint', validation: 'any' },
            { command: 'sqlinject', description: 'Bypass withdrawal authentication', validation: 'any' },
            { command: 'download', argsTemplate: 'wallet-transfer.log', description: 'Siphon crypto to our wallet', validation: 'any' }
        ]
    }
];
