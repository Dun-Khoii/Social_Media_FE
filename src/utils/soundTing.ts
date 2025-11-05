import { useCallback, useEffect, useRef } from "react";

export function useTingSound() {
  const tingRef = useRef<{ play: () => void } | null>(null);

  useEffect(() => {
    tingRef.current = {
      play: () => {
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          const audioContext = new AudioContextClass();

          if (audioContext.state === "suspended") {
            audioContext.resume();
          }

          // Gain chung cho cả ting
          const gainNode = audioContext.createGain();
          gainNode.connect(audioContext.destination);

          // Giảm âm dần để không bị cắt đột ngột
          gainNode.gain.setValueAtTime(0.6, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.4);

          // Oscillator 1: cao (ting)
          const osc1 = audioContext.createOscillator();
          osc1.type = "sine";
          osc1.frequency.setValueAtTime(3500, audioContext.currentTime);
          osc1.connect(gainNode);

          // Oscillator 2: thấp hơn 1 chút (tạo cảm giác dày hơn)
          const osc2 = audioContext.createOscillator();
          osc2.type = "sine";
          osc2.frequency.setValueAtTime(1500, audioContext.currentTime);
          osc2.connect(gainNode);

          // Start cả 2 oscillator gần như cùng lúc
          osc1.start(audioContext.currentTime);
          osc2.start(audioContext.currentTime);

          // Stop sau 0.2s
          osc1.stop(audioContext.currentTime + 0.2);
          osc2.stop(audioContext.currentTime + 0.2);

          osc2.onended = () => {
            audioContext.close();
          };
        } catch (e) {
          console.warn("Ting error:", e);
        }
      },
    };

    return () => {
      tingRef.current = null;
    };
  }, []);

  return tingRef;
}

export function useRingtone() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio("/ringtone.wav");
      audio.loop = true;
      audio.volume = 1;
      audio.preload = "auto";
      audioRef.current = audio;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  const playRingtone = useCallback(async () => {
    if (!audioRef.current || isPlayingRef.current) return;

    try {
      audioRef.current.currentTime = 0;
      audioRef.current.loop = true;
      await audioRef.current.play();
      isPlayingRef.current = true;
      console.log("🔔 Ringtone started");
    } catch (err) {
      console.warn("⚠️ Không thể phát ringtone:", err);
    }
  }, []);

  const stopRingtone = useCallback(() => {
    if (!audioRef.current) return;

    try {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      isPlayingRef.current = false;
      console.log("🔕 Ringtone stopped");
    } catch (err) {
      console.warn("⚠️ Lỗi khi stop ringtone:", err);
    }
  }, []);

  return { playRingtone, stopRingtone };
}
