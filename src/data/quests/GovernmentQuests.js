/**
 * Government Quest Definitions (Difficulty 5-7)
 * Detective-style with mandatory stealth pre-steps (anonymize/vpn-connect).
 */
export const GOVERNMENT_QUESTS = [
    {
        id: 'gov01',
        name: 'Tax Office Records',
        category: 'government',
        difficulty: 5,
        briefing: 'A wealthy client needs their tax records deleted. The government portal runs on a 10.0.x.x network with moderate security. Find the web frontend, audit it for SQLi, and purge the records.',
        reward: 1100,
        xpReward: 350,
        repReward: 14,
        detectionRisk: 40,
        requiredTools: ['nmap', 'burpsuite', 'sqlmap'],
        networkEnv: 'government',
        targetHint: { hostname: 'tax-portal', vulnPort: 443, vulnService: 'https' },
        generateTargets: () => ({}),
        steps: [
            { command: 'vpn-connect', description: 'Activate VPN tunnel for cover', validation: 'none' },
            { command: 'scan', description: 'Scan the government portal network', validation: 'subnet' },
            { command: 'nmap', description: 'Port-scan the tax portal server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the tax portal', validation: 'target-ip' },
            { command: 'webaudit', description: 'Find web application vulnerabilities', validation: 'any' },
            { command: 'sqlinject', description: 'Access and purge tax database', validation: 'any' },
            { command: 'download', argsTemplate: 'tax-records.csv', description: 'Extract records as proof', validation: 'any' }
        ]
    },
    {
        id: 'gov02',
        name: 'Surveillance Bypass',
        category: 'government',
        difficulty: 6,
        briefing: 'A journalist needs surveillance camera footage deleted from a government facility. The CCTV network is on 192.168.x.x. Sniff the camera feeds, exploit the NVR, and wipe the archives.',
        reward: 1500,
        xpReward: 350,
        repReward: 16,
        detectionRisk: 45,
        requiredTools: ['nmap', 'metasploit', 'wireshark'],
        networkEnv: 'government',
        targetHint: { hostname: 'nvr-master', vulnPort: 554, vulnService: 'rtsp' },
        generateTargets: () => ({}),
        steps: [
            { command: 'vpn-connect', description: 'Establish encrypted tunnel', validation: 'none' },
            { command: 'scan', description: 'Map the CCTV network', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the NVR system ports', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the NVR master', validation: 'target-ip' },
            { command: 'sniff', description: 'Intercept live camera feeds', validation: 'none' },
            { command: 'exploit', description: 'Exploit NVR firmware vulnerability', validation: 'any' },
            { command: 'download', argsTemplate: 'footage-index.log', description: 'Delete and verify footage removal', validation: 'any' }
        ]
    },
    {
        id: 'gov03',
        name: 'Classified Document Leak',
        category: 'government',
        difficulty: 7,
        briefing: 'A whistleblower wants classified documents from a government intranet. Maximum stealth required. The classified network is on 10.10.x.x. Route through Tor, exploit the server, and encrypt before delivery.',
        reward: 2000,
        xpReward: 350,
        repReward: 20,
        detectionRisk: 55,
        requiredTools: ['nmap', 'metasploit', 'crypter', 'tor'],
        networkEnv: 'government',
        targetHint: { hostname: 'classified-fs', vulnPort: 22, vulnService: 'ssh' },
        generateTargets: () => ({}),
        steps: [
            { command: 'anonymize', description: 'Route through Tor network', validation: 'none' },
            { command: 'vpn-connect', description: 'Layer VPN over Tor', validation: 'none' },
            { command: 'scan', description: 'Scan government intranet', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the classified file server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the classified server', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit SSH key weakness', validation: 'any' },
            { command: 'download', argsTemplate: 'classified-docs.tar.gz', description: 'Exfiltrate classified documents', validation: 'any' },
            { command: 'encrypt', description: 'Encrypt before delivery', validation: 'none' }
        ]
    },
    {
        id: 'gov04',
        name: 'Election System Hack',
        category: 'government',
        difficulty: 7,
        briefing: 'A foreign entity wants proof-of-concept access to a county election system. No data modification – just proof of access. The election infrastructure is on 172.16.x.x. Full stealth, full chain.',
        reward: 2500,
        xpReward: 350,
        repReward: 22,
        detectionRisk: 60,
        requiredTools: ['nmap', 'metasploit', 'sqlmap', 'burpsuite'],
        networkEnv: 'government',
        targetHint: { hostname: 'election-mgr', vulnPort: 8443, vulnService: 'https' },
        generateTargets: () => ({}),
        steps: [
            { command: 'anonymize', description: 'Maximum anonymization', validation: 'none' },
            { command: 'vpn-connect', description: 'Multi-hop VPN chain', validation: 'none' },
            { command: 'scan', description: 'Scan election infrastructure', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the election management server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to election system', validation: 'target-ip' },
            { command: 'webaudit', description: 'Find web panel vulnerabilities', validation: 'any' },
            { command: 'sqlinject', description: 'Access voter database (read-only)', validation: 'any' },
            { command: 'download', argsTemplate: 'access-proof.png', description: 'Screenshot as proof of access', validation: 'any' }
        ]
    }
];
