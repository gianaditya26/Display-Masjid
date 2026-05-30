import React, { useState, useEffect, useRef } from "react";
import { useSettings } from "../../lib/SettingsContext";
import { Save, Clock, Music, FileAudio } from "lucide-react";

export default function AdminAudio() {
  const { settings, updateSettings } = useSettings();
  const [formData, setFormData] = useState({
    adzanActive: true,
    adzanVolume: 80,
    iqomahActive: true,
    iqomahDuration: 7,
    iqomahVolume: 60,
    sholatDuration: 15,
    quranActive: false,
    quranStart: "04:00",
    quranEnd: "05:00",
    sholawatActive: false,
    sholawatStart: "17:00",
    sholawatEnd: "18:00",
    sholawatUrl: "",
  });
  
  const [uploadStatus, setUploadStatus] = useState("");

  useEffect(() => {
    if (settings) {
      setFormData({
        adzanActive: settings.audio.adzanActive,
        adzanVolume: settings.audio.adzanVolume,
        iqomahActive: settings.audio.iqomahActive,
        iqomahDuration: settings.audio.iqomahDuration,
        iqomahVolume: settings.audio.iqomahVolume,
        sholatDuration: settings.audio.sholatDuration || 15,
        quranActive: settings.audio.quranSchedule?.active ?? false,
        quranStart: settings.audio.quranSchedule?.startTime ?? "04:00",
        quranEnd: settings.audio.quranSchedule?.endTime ?? "05:00",
        sholawatActive: settings.audio.sholawatSchedule?.active ?? false,
        sholawatStart: settings.audio.sholawatSchedule?.startTime ?? "17:00",
        sholawatEnd: settings.audio.sholawatSchedule?.endTime ?? "18:00",
        sholawatUrl: settings.audio.sholawatSchedule?.url ?? "",
      });
    }
  }, [settings]);

  if (!settings) return <div>Loading...</div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    updateSettings({
      audio: {
        ...settings?.audio,
        adzanActive: formData.adzanActive,
        adzanVolume: formData.adzanVolume,
        iqomahActive: formData.iqomahActive,
        iqomahDuration: formData.iqomahDuration,
        iqomahVolume: formData.iqomahVolume,
        sholatDuration: formData.sholatDuration,
        quranSchedule: {
          active: formData.quranActive,
          startTime: formData.quranStart,
          endTime: formData.quranEnd,
        },
        sholawatSchedule: {
          active: formData.sholawatActive,
          startTime: formData.sholawatStart,
          endTime: formData.sholawatEnd,
          url: formData.sholawatUrl,
        }
      } as any // satisfying partial type mapping
    });
    setUploadStatus("Menyimpan...");
    alert("Pengaturan Waktu & Audio Berhasil Disimpan & Diterapkan!");
    setTimeout(() => setUploadStatus(""), 3000);
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 font-sans flex items-center gap-2">
        <Clock className="w-6 h-6 text-amber-500" />
        Pengaturan Waktu Jeda
      </h2>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Durasi Waktu Iqomah (Menit)</label>
            <input
              type="number"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              value={formData.iqomahDuration}
              onChange={(e) => setFormData({ ...formData, iqomahDuration: parseInt(e.target.value) })}
              min="1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Waktu hitung mundur Iqomah setelah Adzan selesai.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Waktu Layar Diam Saat Sholat (Menit)</label>
            <input
              type="number"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              value={formData.sholatDuration}
              onChange={(e) => setFormData({ ...formData, sholatDuration: parseInt(e.target.value) })}
              min="1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Menampilkan himbauan tenang & durasi sebelum kembali ke layar normal.</p>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <span className="mr-4 self-center text-sm text-green-600">{uploadStatus}</span>
          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            Simpan Perubahan
          </button>
        </div>
      </form>
      
      {/* Quran & Sholawat Schedule */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 font-sans flex items-center gap-2">
          <Music className="w-6 h-6 text-green-500" />
          Pengaturan Jadwal Murottal & Sholawat
        </h2>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
          
          <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FileAudio className="w-5 h-5 text-blue-500" />
              Murottal Al-Quran (Otomatis Lanjut Surah)
            </h3>
            
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer mb-2">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  checked={formData.quranActive}
                  onChange={(e) => setFormData({ ...formData, quranActive: e.target.checked })}
                />
                <span className="font-medium text-gray-700">Aktifkan Murottal</span>
              </label>
              <p className="text-sm text-gray-500 ml-7">Audio Al-Quran akan dimainkan otomatis sesuai jadwal di bawah ini. Murottal akan berlanjut ke surah berikutnya saat satu surah selesai, jika masih dalam rentang waktu.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-7">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Waktu Mulai Murottal (HH:mm)</label>
                <input
                  type="time"
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 transition"
                  value={formData.quranStart}
                  onChange={(e) => setFormData({ ...formData, quranStart: e.target.value })}
                  disabled={!formData.quranActive}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Waktu Berhenti Murottal (HH:mm)</label>
                <input
                  type="time"
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 transition"
                  value={formData.quranEnd}
                  onChange={(e) => setFormData({ ...formData, quranEnd: e.target.value })}
                  disabled={!formData.quranActive}
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg mt-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FileAudio className="w-5 h-5 text-amber-500" />
              Upload & Jadwal Sholawat
            </h3>
            
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer mb-2">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                  checked={formData.sholawatActive}
                  onChange={(e) => setFormData({ ...formData, sholawatActive: e.target.checked })}
                />
                <span className="font-medium text-gray-700">Aktifkan Sholawat</span>
              </label>
              <p className="text-sm text-gray-500 ml-7">Audio Sholawat yang diunggah akan dimainkan berulang (loop) dalam rentang waktu di bawah ini.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-7 mb-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Waktu Mulai Sholawat (HH:mm)</label>
                <input
                  type="time"
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 transition"
                  value={formData.sholawatStart}
                  onChange={(e) => setFormData({ ...formData, sholawatStart: e.target.value })}
                  disabled={!formData.sholawatActive}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Waktu Berhenti Sholawat (HH:mm)</label>
                <input
                  type="time"
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 transition"
                  value={formData.sholawatEnd}
                  onChange={(e) => setFormData({ ...formData, sholawatEnd: e.target.value })}
                  disabled={!formData.sholawatActive}
                />
              </div>
            </div>

            <div className="ml-7 border-t border-gray-200 pt-4 mt-4">
               <label className="block text-sm font-semibold text-gray-700 mb-2">URL Audio Sholawat</label>
               <input 
                 type="url"
                 value={formData.sholawatUrl}
                 onChange={(e) => setFormData({ ...formData, sholawatUrl: e.target.value })}
                 placeholder="Contoh: /uploads/sholawat.mp3 atau https://..."
                 className="block w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 transition"
               />
               <p className="text-xs text-gray-500 mt-2">Masukkan URL audio sholawat (Dapat disalin dari menu Kelola File).</p>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100">
            <span className="mr-4 self-center text-sm text-green-600">{uploadStatus}</span>
            <button
              type="submit"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              Simpan Jadwal & Audio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
