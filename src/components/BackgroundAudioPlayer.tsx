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
                let url = data.data.audioFull['05'] || Object.values(data.data.audioFull)[0];
                if (url) {
                   // Ensure it uses https
                   url = (url as string).replace('http://', 'https://');
                   setQuranAudioUrl(url);
                }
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
        quranAudioRef.current.load();
      }
      quranAudioRef.current.play().catch(e => console.error("Quran play error:", e));
    } else {
      quranAudioRef.current.pause();
    }
  }, [quranAudioUrl, shouldPlayQuran]);

  useEffect(() => {
    if (!sholawatAudioRef.current) return;
    
    if (shouldPlaySholawat && sholawatConf?.url) {
        if (sholawatAudioRef.current.src !== sholawatConf.url) {
            sholawatAudioRef.current.src = sholawatConf.url;
            sholawatAudioRef.current.load();
        }
        sholawatAudioRef.current.play().catch(e => console.error("Sholawat play error:", e));
    } else {
        sholawatAudioRef.current.pause();
    }
  }, [shouldPlaySholawat, sholawatConf?.url]);

  return (
    <div style={{ display: 'none' }}>
      <audio ref={quranAudioRef} onEnded={handleSurahEnded} />
      <audio ref={sholawatAudioRef} loop />
    </div>
  );
}
