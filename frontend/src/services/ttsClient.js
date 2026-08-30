import { ttsApi } from './api';

class TTSPlayer {
  constructor() {
    this.currentAudio = null;
    this.currentUtterance = null;
    this.playingId = null;
    this.listeners = new Set();
    this.settings = {
      enabled: true,
      model: 'hexgrad/kokoro-82m',
      voice: 'af_heart',
      speed: 1.0,
      auto_play: false
    };
    this.initSettings();
  }

  async initSettings() {
    try {
      const res = await ttsApi.getSettings();
      if (res.data) {
        this.settings = res.data;
      }
    } catch (e) {
      console.warn('Could not load TTS settings from server:', e.message);
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(playingId, state) {
    this.listeners.forEach(fn => fn(playingId, state));
  }

  cleanText(markdown = '') {
    if (!markdown) return '';
    return markdown
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/^#+\s+/gm, '')
      .replace(/^>\s+/gm, '')
      .replace(/(\*\*|__)(.*?)\1/g, '$2')
      .replace(/(\*|_)(.*?)\1/g, '$2')
      .replace(/~~(.*?)~~/g, '$1')
      .replace(/^[\s*-]+\s+/gm, '')
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
    const previousId = this.playingId;
    this.playingId = null;
    if (previousId) {
      this.notify(previousId, 'stopped');
    }
  }

  async speak(text, id = 'default', customConfig = {}) {
    // If clicking on already playing message, toggle stop
    if (this.playingId === id) {
      this.stop();
      return;
    }

    this.stop();
    this.playingId = id;
    this.notify(id, 'loading');

    const clean = this.cleanText(text);
    if (!clean) {
      this.notify(id, 'stopped');
      this.playingId = null;
      return;
    }

    const config = { ...this.settings, ...customConfig };

    // If browser-native selected or explicitly forced
    if (config.model === 'browser-native' || config.voice === 'browser-native') {
      this.speakWithBrowser(clean, id, config);
      return;
    }

    try {
      const response = await ttsApi.generateAudio({
        text: clean,
        model: config.model || 'hexgrad/kokoro-82m',
        voice: config.voice || 'af_heart',
        speed: config.speed || 1.0
      });

      const audioBlob = response.data;
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      this.currentAudio = audio;

      audio.onplay = () => {
        this.notify(id, 'playing');
      };

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        this.playingId = null;
        this.currentAudio = null;
        this.notify(id, 'stopped');
      };

      audio.onerror = (e) => {
        console.warn('Audio playback failed, falling back to WebSpeech:', e);
        URL.revokeObjectURL(audioUrl);
        this.speakWithBrowser(clean, id, config);
      };

      await audio.play();
    } catch (err) {
      console.warn('Server TTS failed, falling back to client-side WebSpeech synthesis:', err.message);
      this.speakWithBrowser(clean, id, config);
    }
  }

  speakWithBrowser(cleanText, id, config) {
    if (!('speechSynthesis' in window)) {
      console.error('Speech synthesis not supported in this browser.');
      this.notify(id, 'stopped');
      this.playingId = null;
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = config.speed || 1.0;
    utterance.pitch = 1.0;

    // Pick suitable voice if available
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel')));
      if (preferred) utterance.voice = preferred;
    }

    utterance.onstart = () => {
      this.notify(id, 'playing');
    };

    utterance.onend = () => {
      this.playingId = null;
      this.currentUtterance = null;
      this.notify(id, 'stopped');
    };

    utterance.onerror = () => {
      this.playingId = null;
      this.currentUtterance = null;
      this.notify(id, 'stopped');
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }
}

export const ttsPlayer = new TTSPlayer();
