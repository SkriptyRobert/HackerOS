/**
 * Corporate Quest Definitions (Difficulty 4-6)
 * Detective-style: scan → nmap → connect → exploit → exfiltrate
 * Corporate environments have more hosts and potential honeypots.
 */
export const CORPORATE_QUESTS = [
    {
        id: 'corp01',
        name: 'Corporate VPN Breach',
        category: 'corporate',
        difficulty: 4,
        briefing: 'A competitor wants internal emails from MegaCorp. Their VPN endpoint has a known CVE. The corporate DMZ is on 10.0.x.x. Scan it, exploit the VPN gateway, intercept traffic, and grab the email archives.',
        reward: 750,
        xpReward: 250,
        repReward: 10,
        detectionRisk: 30,
        requiredTools: ['nmap', 'metasploit', 'wireshark'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'vpn-gw', vulnPort: 443, vulnService: 'https' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the corporate DMZ', validation: 'subnet' },
            { command: 'nmap', description: 'Port-scan the VPN gateway', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the VPN endpoint', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit VPN CVE', validation: 'any' },
            { command: 'sniff', description: 'Intercept internal email traffic', validation: 'none' },
            { command: 'download', argsTemplate: 'emails.pst', description: 'Extract email archives', validation: 'any' }
        ]
    },
    {
        id: 'corp02',
        name: 'CEO Email Compromise',
        category: 'corporate',
        difficulty: 5,
        briefing: 'Gain access to the CEO\'s email. The mail server runs on an outdated Exchange version on the 172.16.x.x corporate network. Exploit the server, crack the CEO\'s account, and download everything.',
        reward: 1000,
        xpReward: 350,
        repReward: 14,
        detectionRisk: 38,
        requiredTools: ['nmap', 'metasploit', 'hydra'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'mail-exch', vulnPort: 587, vulnService: 'smtp' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Discover the corporate mail network', validation: 'subnet' },
            { command: 'lookup', description: 'Resolve the mail server hostname', validation: 'any' },
            { command: 'nmap', description: 'Scan Exchange server ports', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the mail server', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit outdated Exchange CVE', validation: 'any' },
            { command: 'bruteforce', description: 'Crack the CEO\'s email password', validation: 'any' },
            { command: 'download', argsTemplate: 'ceo-inbox.pst', description: 'Download the CEO\'s inbox', validation: 'any' }
        ]
    },
    {
        id: 'corp03',
        name: 'R&D Server Heist',
        category: 'corporate',
        difficulty: 5,
        briefing: 'Steal research data from a tech company\'s R&D server. Industrial espionage pays well. The R&D lab is isolated on 10.10.x.x. You\'ll need to pivot through the DMZ to reach it. Encrypt the goods before exfil.',
        reward: 1200,
        xpReward: 350,
        repReward: 15,
        detectionRisk: 40,
        requiredTools: ['nmap', 'metasploit', 'crypter'],
        networkEnv: 'datacenter',
        targetHint: { hostname: 'rd-mainframe', vulnPort: 22, vulnService: 'ssh' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Map the R&D network segment', validation: 'subnet' },
            { command: 'whois', description: 'Investigate hosts for the mainframe', validation: 'any' },
            { command: 'nmap', description: 'Deep scan the R&D mainframe', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the R&D server', validation: 'target-ip' },
            { command: 'exploit', description: 'Pivot through DMZ into R&D', validation: 'any' },
            { command: 'download', argsTemplate: 'research-data.tar.gz', description: 'Copy R&D documents', validation: 'any' },
            { command: 'encrypt', description: 'Encrypt stolen data for transfer', validation: 'none' }
        ]
    },
    {
        id: 'corp04',
        name: 'Ransomware Deployment',
        category: 'corporate',
        difficulty: 6,
        briefing: 'Deploy ransomware on a logistics company\'s network. The client provides the payload – you just need to deliver it. Their infrastructure runs on 192.168.x.x. Gain access, prepare the payload, and deploy. Maximum damage.',
        reward: 1800,
        xpReward: 350,
        repReward: 18,
        detectionRisk: 50,
        requiredTools: ['nmap', 'metasploit', 'rootkit', 'crypter'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'core-srv', vulnPort: 3389, vulnService: 'rdp' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the logistics network', validation: 'subnet' },
            { command: 'nmap', description: 'Find the core server RDP port', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the core server', validation: 'target-ip' },
            { command: 'exploit', description: 'Gain initial admin access', validation: 'any' },
            { command: 'encrypt', description: 'Prepare ransomware payload', validation: 'none' },
            { command: 'implant', description: 'Deploy ransomware across network', validation: 'any' }
        ]
    }
];
