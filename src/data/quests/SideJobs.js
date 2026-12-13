/**
 * Side Job Definitions (Repeatable)
 */
export const SIDE_JOBS = [
    {
        id: 'job01',
        name: 'Data Entry',
        category: 'sidejob',
        difficulty: 0,
        briefing: 'Boring but safe. Process raw data for a marketing firm. No tools required.',
        reward: 50,
        xpReward: 25,
        repReward: 1,
        detectionRisk: 0,
        requiredTools: [],
        repeatable: true,
        generateTargets: () => ({ targetFile: 'data-file-' + Math.floor(Math.random() * 999) + '.csv' }),
        steps: [
            { command: 'download', argsTemplate: '{targetFile}', description: 'Download raw data', validation: 'any' },
            { command: 'upload', argsTemplate: '{targetFile}', description: 'Upload processed data', validation: 'any' }
        ]
    },
    {
        id: 'job02',
        name: 'Spam Campaign',
        category: 'sidejob',
        difficulty: 1,
        briefing: 'Send bulk emails for a questionable pharmacy. Low risk, easy money.',
        reward: 80,
        xpReward: 80,
        repReward: 2,
        detectionRisk: 5,
        requiredTools: [],
        repeatable: true,
        generateTargets: () => ({ targetList: 'email-list-' + Math.floor(Math.random() * 999) + '.txt' }),
        steps: [
            { command: 'download', argsTemplate: '{targetList}', description: 'Download email list', validation: 'any' },
            { command: 'upload', argsTemplate: 'spam_payload.exe', description: 'Upload spam bot', validation: 'any' }
        ]
    }
];
