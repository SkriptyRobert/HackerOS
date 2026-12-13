/**
 * Network Quest Definitions (Difficulty 1-3)
 * Detective-style: scan → nmap → connect → attack → exfiltrate
 * Each quest provides network intel in the briefing so players know what subnet to scan.
 */
export const NETWORK_QUESTS = [
    {
        id: 'net01',
        name: 'First Blood',
        category: 'network',
        difficulty: 1,
        difficulty: 1,
        briefing: 'Welcome to the underground, rookie. A small business left their FTP server wide open. Our intel says the network sits on a 10.0.x.x range. Scan it, find the server, and grab what you can. Easy money.',
        reward: 200,
        xpReward: 80,
        repReward: 5,
        detectionRisk: 5,
        requiredTools: ['nmap'],
        networkEnv: 'residential',
        targetHint: { hostname: 'fileserv', vulnPort: 21, vulnService: 'ftp' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the local subnet to discover hosts', validation: 'subnet' },
            { command: 'nmap', description: 'Port-scan the file server to find open services', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the vulnerable host on the correct port (e.g. connect 10.0.x.x 21)', validation: 'target-ip-port' },
            { command: 'attack', description: 'Exploit the open FTP service', validation: 'any' },
            { command: 'download', argsTemplate: 'loot.zip', description: 'Download the stolen files', validation: 'any' }
        ]
    },
    {
        id: 'net02',
        name: 'Café Creeper',
        category: 'network',
        difficulty: 1,
        briefing: 'A coffee shop has terrible WiFi security – WPA2 with a dictionary password. Crack the WiFi, scan the internal network on 192.168.x.x, and grab the POS terminal data. Free coffee money.',
        reward: 250,
        xpReward: 80,
        repReward: 6,
        detectionRisk: 8,
        requiredTools: ['nmap'],
        networkEnv: 'residential',
        targetHint: { hostname: 'pos-terminal', vulnPort: 8080, vulnService: 'http' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the café network for devices', validation: 'subnet' },
            { command: 'nmap', description: 'Port-scan the POS terminal', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the POS system on its HTTP port', validation: 'target-ip-port' },
            { command: 'attack', description: 'Exploit the weak HTTP service', validation: 'any' },
            { command: 'download', argsTemplate: 'transactions.db', description: 'Exfiltrate transaction data', validation: 'any' }
        ]
    },
    {
        id: 'net03',
        name: 'Printer Pivot',
        category: 'network',
        difficulty: 2,
        briefing: 'A law office has a networked printer with default credentials. Use it as a pivot point to reach their document server. Intel: network is on 172.16.x.x. Watch for honeypots – they hired a consultant recently.',
        reward: 400,
        xpReward: 120,
        repReward: 8,
        detectionRisk: 15,
        requiredTools: ['nmap', 'hydra'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'docserv', vulnPort: 445, vulnService: 'smb' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Discover hosts on the office network', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the document server for open ports', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the document server via SMB', validation: 'target-ip-port' },
            { command: 'attack', description: 'Exploit the SMB file share vulnerability', validation: 'any' },
            { command: 'download', argsTemplate: 'case-files.tar', description: 'Download confidential case files', validation: 'any' }
        ]
    },
    {
        id: 'net04',
        name: 'Shadow Broker',
        category: 'network',
        difficulty: 2,
        briefing: 'A data broker stores stolen credentials on a hidden server. Another hacker wants you to steal from the thief. The server is on a 10.10.x.x subnet. Be careful – these people know what they\'re doing.',
        reward: 500,
        xpReward: 120,
        repReward: 10,
        detectionRisk: 20,
        requiredTools: ['nmap', 'hydra'],
        networkEnv: 'datacenter',
        targetHint: { hostname: 'vault', vulnPort: 3306, vulnService: 'mysql' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the data broker\'s subnet', validation: 'subnet' },
            { command: 'lookup', description: 'Look up the vault server hostname', validation: 'any' },
            { command: 'nmap', description: 'Deep scan the vault for services', validation: 'target-ip' },
            { command: 'connect', description: 'Establish connection to the vault on the database port', validation: 'target-ip-port' },
            { command: 'attack', description: 'Exploit the MySQL service', validation: 'any' },
            { command: 'download', argsTemplate: 'credentials.dump', description: 'Exfiltrate the credential database', validation: 'any' }
        ]
    },
    {
        id: 'net05',
        name: 'Ghost Protocol',
        category: 'network',
        difficulty: 3,
        briefing: 'A startup\'s dev server has an exposed SSH port with weak keys. Their entire source code repo is there. Intel points to a 192.168.x.x network. Multiple honeypots detected – tread carefully.',
        reward: 700,
        xpReward: 180,
        repReward: 12,
        detectionRisk: 25,
        requiredTools: ['nmap', 'hydra'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'devbox', vulnPort: 22, vulnService: 'ssh' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Map the startup\'s network', validation: 'subnet' },
            { command: 'whois', description: 'Investigate suspicious hosts', validation: 'any' },
            { command: 'nmap', description: 'Port-scan the dev server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the development box on the SSH port', validation: 'target-ip-port' },
            { command: 'attack', description: 'Exploit the weak SSH credentials', validation: 'any' },
            { command: 'download', argsTemplate: 'source-repo.tar.gz', description: 'Clone the source code repository', validation: 'any' }
        ]
    }
];
