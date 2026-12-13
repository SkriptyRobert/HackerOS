import NetworkSimulator from './src/systems/NetworkSimulator.js';

const sim = new NetworkSimulator();
const net = sim.generateNetwork('residential', { hostname: 'pos-terminal', vulnPort: 8080, vulnService: 'http' });

console.log("Target ports:", net.targetHost.ports);
