import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from '../lib/SettingsContext';
import moment from 'moment';

interface BackgroundAudioPlayerProps {
  now: Date;
  soundEnabled: boolean;
  activePrayerEvent: any; // Just for pausing if adzan is active
}

// Based on api.quran.com or equran.id
const QURAN_API_URL = "https://equran.id/api/v2/surat";

export default function BackgroundAudioPlayer({ now, soundEnabled, activePrayerEvent }: BackgroundAudioPlayerProps) {
  const { settings } = useSettings();
  const quranAudioRef = useRef<HTMLAudioElement | null>(null);
  const sholawatAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const [currentSurah, setCurrentSurah] = useState(1);
  const [quranAudioUrl, setQuranAudioUrl] = useState("");
  
  // Track state
  const isAdzanTime = activePrayerEvent !== null;

  // 1. check schedules
  const quranConf = settings?.audio?.quranSchedule;
  const sholawatConf = settings?.audio?.sholawatSchedule;

  const isActiveSchedule = (conf: any) => {
    if (!conf || !conf.active) return false;
    const currentHM = moment(now).format("HH:mm");
    return currentHM >= conf.startTime && currentHM <= conf.endTime;
  };

  const shouldPlayQuran = isActiveSchedule(quranConf) && !isAdzanTime && soundEnabled;
  const shouldPlaySholawat = isActiveSchedule(sholawatConf) && !isAdzanTime && soundEnabled;

  // --- Quran Logic ---
  useEffect(() => {
    if (!quranAudioRef.current) {
      quranAudioRef.current = new Audio();
      quranAudioRef.current.addEventListener('ended', handleSurahEnded);
    }
    return () => {
      if (quranAudioRef.current) {
        quranAudioRef.current.removeEventListener('ended', handleSurahEnded);
        quranAudioRef.current.pause();
      }
    }
  }, []);

  const handleSurahEnded = () => {
    setCurrentSurah(prev => prev < 114 ? prev + 1 : 1);
  };

  useEffect(() => {
    if (shouldPlayQuran) {
      // Fetch surah audio URL if not set
      fetch(`${QURAN_API_URL}/${currentSurah}`)
        .then(res => res.json())
        .then(data => {
            if (data.data?.audioFull) {
                // Use the first available audio (e.g., Mishary Rashid Al-Afasy - id 05)
                const url = data.data.audioFull['05'] || Object.values(data.data.audioFull)[0];
                setQuranAudioUrl(url as string);
            }
        })
        .catch(err => console.error("Quran source fetch error", err));
    }
  }, [currentSurah, shouldPlayQuran]);

  useEffect(() => {
    if (!quranAudioRef.current) return;
    
    if (shouldPlayQuran && quranAudioUrl) {
      if (quranAudioRef.current.src !== quranAudioUrl) {
        quranAudioRef.current.src = quranAudioUrl;
      }
      quranAudioRef.current.play().catch(e => console.error("Quran play error:", e));
    } else {
      quranAudioRef.current.pause();
    }
  }, [quranAudioUrl, shouldPlayQuran]);

  // --- Sholawat Logic ---
  useEffect(() => {
    if (!sholawatAudioRef.current) {
      sholawatAudioRef.current = new Audio();
      sholawatAudioRef.current.loop = true; // Loop sholawat
    }
    return () => {
      if (sholawatAudioRef.current) {
        sholawatAudioRef.current.pause();
      }
    }
  }, []);

  useEffect(() => {
    const loadSholawat = async () => {
      if (sholawatConf?.url && sholawatAudioRef.current) {
         sholawatAudioRef.current.src = sholawatConf.url;
      }
    };
    loadSholawat();
  }, [sholawatConf?.url]);

  useEffect(() => {
    if (!sholawatAudioRef.current) return;
    
    if (shouldPlaySholawat && sholawatAudioRef.current.src) {
        sholawatAudioRef.current.play().catch(e => console.error("Sholawat play error:", e));
    } else {
        sholawatAudioRef.current.pause();
    }
  }, [shouldPlaySholawat]);

  return null; // Invisible player
}
