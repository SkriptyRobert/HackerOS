/**
 * Quest definitions for HackerOS v2.0
 * Each quest has multi-step objectives the player must complete in the Terminal.
 */

function randomIP() {
    const subnets = ['192.168.1', '192.168.0', '10.0.0', '10.10.1', '172.16.0', '172.16.5'];
    return subnets[Math.floor(Math.random() * subnets.length)] + '.' + (10 + Math.floor(Math.random() * 240));
}

function randomSSID() {
    const names = ['CafeNet', 'FreeWiFi_5G', 'TP-LINK_A2B4', 'NETGEAR-Guest', 'Linksys00842', 'xfinitywifi', 'ATT-Home-3920', 'iPhone_Hotspot'];
    return names[Math.floor(Math.random() * names.length)];
}

function randomHash() {
    const chars = '0123456789abcdef';
    let h = '';
    for (let i = 0; i < 8; i++) h += chars[Math.floor(Math.random() * 16)];
    return h;
}

function randomURL() {
    const domains = ['portal.corp-tech.io', 'admin.globalbank.net', 'db.university-sys.edu', 'cms.newsdaily.com', 'api.cryptoex.io', 'hr.megacorp.com'];
    return domains[Math.floor(Math.random() * domains.length)];
}

export const QUEST_DEFINITIONS = [
    // ═══════════════════════════════════════════
    //  SIDE JOBS (Repeatable, No Tools)
    // ═══════════════════════════════════════════
    {
        id: 'job01',
        name: 'Data Entry',
        category: 'sidejob',
        difficulty: 0,
        briefing: 'Boring but safe. Process raw data for a marketing firm. No tools required.',
        reward: 50,
        xpReward: 5,
        repReward: 1,
        detectionRisk: 0,
        requiredTools: [],
        repeatable: true,
        generateTargets: () => ({ targetFile: 'data_file_' + Math.floor(Math.random() * 999) + '.csv' }),
        steps: [
            { command: 'download', argsTemplate: '{targetFile}', description: 'Download raw data' },
            { command: 'upload', argsTemplate: '{targetFile}', description: 'Upload processed data' }
        ]
    },
    {
        id: 'job02',
        name: 'Spam Campaign',
        category: 'sidejob',
        difficulty: 1,
        briefing: 'Send bulk emails for a questionable pharmacy. Low risk, easy money.',
        reward: 80,
        xpReward: 8,
        repReward: 2,
        detectionRisk: 5,
        requiredTools: [],
        repeatable: true,
        generateTargets: () => ({ targetList: 'email_list_' + Math.floor(Math.random() * 999) + '.txt' }),
        steps: [
            { command: 'download', argsTemplate: '{targetList}', description: 'Download email list' },
            { command: 'upload', argsTemplate: 'spam_payload.exe', description: 'Upload spam bot' }
        ]
    },


    // ═══════════════════════════════════════
    //  NETWORK (Difficulty 1-3)
    // ═══════════════════════════════════════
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
    },

    // ═══════════════════════════════════════
    //  WEB (Difficulty 2-4)
    // ═══════════════════════════════════════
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
    },

    // ═══════════════════════════════════════
    //  DATABASE (Difficulty 3-5)
    // ═══════════════════════════════════════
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
    },

    // ═══════════════════════════════════════
    //  CORPORATE (Difficulty 4-6)
    // ═══════════════════════════════════════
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
    },

    // ═══════════════════════════════════════
    //  GOVERNMENT (Difficulty 5-7)
    // ═══════════════════════════════════════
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
    },

    // ═══════════════════════════════════════
    //  MILITARY (Difficulty 7-8)
    // ═══════════════════════════════════════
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
