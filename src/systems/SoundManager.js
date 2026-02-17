/**
 * SoundManager – Procedural audio system using Web Audio API.
 * Provides scene-specific ambient drones, SFX for terminal events, and atmosphere.
 */
export default class SoundManager {
    constructor() {
        this.audioCtx = null;
        this.masterGain = null;
        this.activeNodes = [];
        this.currentScene = null;
        this.initialized = false;
    }

    /**
     * Initialize the audio context (must be called after user interaction).
     */
    init() {
        if (this.initialized) return;
        try {
            // Use singleton context if possible
            if (!SoundManager._sharedCtx) {
                SoundManager._sharedCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            this.audioCtx = SoundManager._sharedCtx;

            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }

            this.masterGain = this.audioCtx.createGain();
            this.masterGain.gain.value = 0.04;
            this.masterGain.connect(this.audioCtx.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('[SoundManager] Init failed:', e);
        }
    }

    /**
     * Play scene-specific ambient drone.
     * @param {'desktop'|'terminal'|'mission'|'messenger'|'boot'} sceneName
     */
    playSceneAmbient(sceneName) {
        if (!this.initialized || this.currentScene === sceneName) return;
        if (this.audioCtx && this.audioCtx.state === 'closed') return;
        this.stopAll();

        // Ensure context is running (can be suspended by browser)
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }

        this.currentScene = sceneName;

        const presets = {
            desktop: { freq: 55, type: 'sawtooth', filter: 300, volume: 0.5 },
            terminal: { freq: 82.5, type: 'sine', filter: 500, volume: 0.6 },
            mission: { freq: 65, type: 'triangle', filter: 250, volume: 0.4 },
            messenger: { freq: 73, type: 'sine', filter: 400, volume: 0.3 },
            boot: { freq: 110, type: 'square', filter: 200, volume: 0.3 }
        };

        const preset = presets[sceneName] || presets.desktop;
        this._createDrone(preset.freq, preset.volume, preset.type, preset.filter);
        // Add overtone
        this._createDrone(preset.freq * 1.5, preset.volume * 0.4, 'sine', preset.filter * 0.8);
    }

    /**
     * Play a short SFX blip.
     * @param {'success'|'error'|'scan'|'connect'|'attack'|'honeypot'|'keystroke'} type
     */
    playSFX(type) {
        if (!this.initialized || !this.audioCtx) return;

        const sfxMap = {
            success: { freq: 880, duration: 0.15, type: 'sine' },
            error: { freq: 220, duration: 0.2, type: 'square' },
            scan: { freq: 440, duration: 0.3, type: 'sawtooth' },
            connect: { freq: 660, duration: 0.1, type: 'sine' },
            attack: { freq: 150, duration: 0.4, type: 'sawtooth' },
            honeypot: { freq: 100, duration: 0.6, type: 'square' },
            keystroke: { freq: 2000, duration: 0.02, type: 'square' }
        };

        const sfx = sfxMap[type] || sfxMap.keystroke;

        if (this.audioCtx.state === 'closed') return;

        try {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = sfx.type;
            osc.frequency.value = sfx.freq;
            gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + sfx.duration);

            osc.connect(gain);
            gain.connect(this.masterGain);

            osc.start();
            osc.stop(this.audioCtx.currentTime + sfx.duration + 0.05);

            // Auto-cleanup SFX nodes
            osc.onended = () => {
                try {
                    osc.disconnect();
                    gain.disconnect();
                } catch (e) { /* ignore */ }
            };
        } catch (e) {
            console.warn('[SoundManager] SFX failed:', e);
        }
    }

    /**
     * Stop all active audio nodes and disconnect them.
     */
    stopAll() {
        this.activeNodes.forEach(node => {
            try {
                node.osc.stop();
                node.osc.disconnect();
                if (node.lfo) {
                    node.lfo.stop();
                    node.lfo.disconnect();
                }
                if (node.gain) node.gain.disconnect();
                if (node.filter) node.filter.disconnect();
                if (node.lfoGain) node.lfoGain.disconnect();
            } catch (e) { /* ignore */ }
        });
        this.activeNodes = [];
        this.currentScene = null;
    }

    /**
     * Set master volume (0-1).
     */
    setVolume(val) {
        if (this.masterGain) {
            this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, val)) * 0.04, this.audioCtx.currentTime, 0.1);
        }
    }

    // --- Internal ---

    _createDrone(freq, volume, type, filterFreq) {
        if (!this.audioCtx) return;

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const filter = this.audioCtx.createBiquadFilter();

        osc.type = type;
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = filterFreq;
        filter.Q.value = 2;
        gain.gain.value = volume;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start();

        // Subtle LFO modulation
        const lfo = this.audioCtx.createOscillator();
        const lfoGain = this.audioCtx.createGain();
        lfo.frequency.value = 0.08 + Math.random() * 0.1;
        lfoGain.gain.value = freq * 0.02;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();

        this.activeNodes.push({ osc, gain, filter, lfo, lfoGain });
    }
}
// Static property for cross-instance singleton context
SoundManager._sharedCtx = null;

