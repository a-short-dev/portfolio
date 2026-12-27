/**
 * Zero-dependency Web Audio tactile foley synthesizer.
 * Audio is strictly OFF by default until the user explicitly opts in.
 */

class TactileFoleyEngine {
	private enabled = false;
	private ctx: AudioContext | null = null;

	public isEnabled(): boolean {
		return this.enabled;
	}

	public setEnabled(next: boolean): boolean {
		this.enabled = next;
		if (next) {
			void this.resumeAndClick();
		}
		return this.enabled;
	}

	private getContext(): AudioContext | null {
		if (typeof window === "undefined") return null;
		const AudioCtor = window.AudioContext;
		if (!AudioCtor) return null;
		if (!this.ctx) {
			this.ctx = new AudioCtor();
		}
		return this.ctx;
	}

	private async resumeAndClick(): Promise<void> {
		const ac = this.getContext();
		if (!ac) return;
		if (ac.state === "suspended") {
			await ac.resume().catch(() => {});
		}
		this.playSwitchClick();
	}

	/** Crisp mechanical switch click */
	public playSwitchClick(): void {
		if (!this.enabled) return;
		const ac = this.getContext();
		if (!ac || ac.state === "suspended") return;
		const now = ac.currentTime;
		const osc = ac.createOscillator();
		const gain = ac.createGain();
		osc.type = "triangle";
		osc.frequency.setValueAtTime(980, now);
		osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
		gain.gain.setValueAtTime(0.05, now);
		gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
		osc.connect(gain).connect(ac.destination);
		osc.start(now);
		osc.stop(now + 0.035);
	}

	/** Subtle detent tick when stepping through projects */
	public playDetentTick(): void {
		if (!this.enabled) return;
		const ac = this.getContext();
		if (!ac || ac.state === "suspended") return;
		const now = ac.currentTime;
		const osc = ac.createOscillator();
		const gain = ac.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(520, now);
		osc.frequency.exponentialRampToValueAtTime(180, now + 0.032);
		gain.gain.setValueAtTime(0.04, now);
		gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
		osc.connect(gain).connect(ac.destination);
		osc.start(now);
		osc.stop(now + 0.04);
	}

	/** Soft low-frequency swell when opening a project dossier */
	public playDrawerSwell(): void {
		if (!this.enabled) return;
		const ac = this.getContext();
		if (!ac || ac.state === "suspended") return;
		const now = ac.currentTime;
		const osc = ac.createOscillator();
		const gain = ac.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(120, now);
		osc.frequency.exponentialRampToValueAtTime(165, now + 0.24);
		gain.gain.setValueAtTime(0.001, now);
		gain.gain.linearRampToValueAtTime(0.045, now + 0.06);
		gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
		osc.connect(gain).connect(ac.destination);
		osc.start(now);
		osc.stop(now + 0.3);
	}

	public dispose(): void {
		if (this.ctx) {
			void this.ctx.close().catch(() => {});
			this.ctx = null;
		}
	}
}

export const tactileFoley = new TactileFoleyEngine();
