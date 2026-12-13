/**
 * Database Quest Definitions (Difficulty 3-5)
 * Detective-style: scan → nmap → connect → bruteforce/sqlinject → exfiltrate
 */
export const DATABASE_QUESTS = [
    {
        id: 'db01',
        name: 'University Records',
        category: 'database',
        difficulty: 3,
        briefing: 'A student is paying big money to have their grades changed. The university database server is on a 172.16.x.x academic network. Find it, crack the SSH login, inject SQL to modify records, and extract proof.',
        reward: 450,
        xpReward: 180,
        repReward: 8,
        detectionRisk: 20,
        requiredTools: ['nmap', 'hydra', 'sqlmap'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'db-student', vulnPort: 22, vulnService: 'ssh' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the university network', validation: 'subnet' },
            { command: 'nmap', description: 'Port-scan the database server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the DB server', validation: 'target-ip' },
            { command: 'bruteforce', description: 'Crack the SSH credentials', validation: 'any' },
            { command: 'sqlinject', description: 'Access and modify student records', validation: 'any' },
            { command: 'download', argsTemplate: 'records.csv', description: 'Extract modified transcript', validation: 'any' }
        ]
    },
    {
        id: 'db02',
        name: 'Hospital Patient Data',
        category: 'database',
        difficulty: 4,
        briefing: 'Medical records are worth a fortune on the DarkNet. A hospital server has outdated security patches. Network sits on 10.0.x.x. Find the patient database, exploit the legacy server, and exfiltrate records.',
        reward: 700,
        xpReward: 250,
        repReward: 10,
        detectionRisk: 30,
        requiredTools: ['nmap', 'metasploit', 'sqlmap'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'emr-server', vulnPort: 1433, vulnService: 'mssql' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Discover hospital network hosts', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the EMR server ports', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the medical records server', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit unpatched MSSQL service', validation: 'any' },
            { command: 'sqlinject', description: 'Query patient database tables', validation: 'any' },
            { command: 'download', argsTemplate: 'patient-data.tar', description: 'Exfiltrate patient records', validation: 'any' }
        ]
    },
    {
        id: 'db03',
        name: 'Insurance Company Leak',
        category: 'database',
        difficulty: 4,
        briefing: 'Extract policy holder data from an insurance company. They store everything in plain text like animals. The admin panel is on a 192.168.x.x internal network. Brute-force the login and take everything.',
        reward: 650,
        xpReward: 250,
        repReward: 9,
        detectionRisk: 28,
        requiredTools: ['nmap', 'hydra', 'sqlmap'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'ins-admin', vulnPort: 8080, vulnService: 'http' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Scan the insurance network', validation: 'subnet' },
            { command: 'nmap', description: 'Find the admin panel server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the admin server', validation: 'target-ip' },
            { command: 'bruteforce', description: 'Crack the admin login', validation: 'any' },
            { command: 'download', argsTemplate: 'policies.csv', description: 'Download all policy data', validation: 'any' }
        ]
    },
    {
        id: 'db04',
        name: 'Law Firm Confidential',
        category: 'database',
        difficulty: 5,
        briefing: 'A rival firm is paying for case files. The target uses encrypted storage but weak network security. Their file server is on 10.10.x.x. Exploit the server, crack the encryption, and deliver the goods.',
        reward: 900,
        xpReward: 350,
        repReward: 12,
        detectionRisk: 35,
        requiredTools: ['nmap', 'metasploit', 'john', 'crypter'],
        networkEnv: 'corporate',
        targetHint: { hostname: 'lawfiles', vulnPort: 445, vulnService: 'smb' },
        generateTargets: () => ({}),
        steps: [
            { command: 'scan', description: 'Map the law firm network', validation: 'subnet' },
            { command: 'nmap', description: 'Scan the file server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the file server', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit SMB vulnerability', validation: 'any' },
            { command: 'crack', description: 'Crack the file encryption key', validation: 'any' },
            { command: 'download', argsTemplate: 'case-files.enc', description: 'Transfer encrypted case files', validation: 'any' },
            { command: 'encrypt', description: 'Re-encrypt data for safe delivery', validation: 'none' }
        ]
    }
];
