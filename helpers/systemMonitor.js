import os from 'os';

let monitorInterval = null;
let lastCpuUsage = null;

export const getCpuUsage = () => {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;

    cpus.forEach((cpu) => {
        for (const type in cpu.times) {
            totalTick += cpu.times[type];
        }
        totalIdle += cpu.times.idle;
    });

    const idle = totalIdle / cpus.length;
    const total = totalTick / cpus.length;
    const usage = 100 - ~~(100 * idle / total);

    return usage;
};

export const startMonitoring = (cpuThreshold, callback) => {
    lastCpuUsage = getCpuUsage();

    monitorInterval = setInterval(() => {
        const cpuUsage = getCpuUsage();

        if (cpuUsage >= cpuThreshold) {
            console.warn(`CPU threshold exceeded: ${cpuUsage}%`);
            callback(cpuUsage);
        }
    }, 5000);
};

export const stopMonitoring = () => {
    if (monitorInterval) {
        clearInterval(monitorInterval);
        monitorInterval = null;
    }
};

