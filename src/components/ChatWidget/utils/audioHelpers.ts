import { AUDIO_NOTIFICATION } from "../constants";
import { logger } from "@/utils/logger";

/**
 * Plays a notification sound when a bot message arrives
 */
export function playNotificationSound(): void {
    if (typeof window === "undefined") return;

    try {
        const audioContext = new (window.AudioContext ||
            (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = AUDIO_NOTIFICATION.frequency;
        oscillator.type = AUDIO_NOTIFICATION.type;

        gainNode.gain.setValueAtTime(
            AUDIO_NOTIFICATION.volume,
            audioContext.currentTime
        );
        gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + AUDIO_NOTIFICATION.duration
        );

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + AUDIO_NOTIFICATION.duration);
    } catch (err) {
        logger.debug("[ChatWidget] Audio notification error:", err);
    }
}

