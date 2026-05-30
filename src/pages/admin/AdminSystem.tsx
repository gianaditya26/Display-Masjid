import React, { useState, useRef } from "react";
import { useSettings, DEFAULT_SETTINGS } from "../../lib/SettingsContext";
import { Database, RefreshCw, Upload, Download, AlertTriangle, ShieldAlert } from "lucide-react";

export default function AdminSystem() {
  const { settings, updateSettings } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showResetModal, setShowResetModal] = useState(false);
  const [importStatus, setImportStatus] = useState("");

  const handleRefreshDisplay = () => {
    updateSettings({ lastRefresh: Date.now() });
    alert("Perintah muat ulang (refresh) telah dikirim ke TV Display!");
  };

  const handleExport = () => {
    if (!settings) return;
    
    // We create a deep copy to clean up unnecessary fields if needed, but here we just export the state
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", `jasma_backup_${new Date().getTime()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (importedData && typeof importedData === "object") {
           // Basic validation: must have some fundamental properties
           if (importedData.display && importedData.layout !== undefined || importedData.mosqueName) {
              await updateSettings({ ...importedData, lastRefresh: Date.now() });
              setImportStatus("Database berhasil diimpor!");
              setTimeout(() => setImportStatus(""), 4000);
           } else {
              alert("File tidak valid. Pastikan itu adalah backup dari aplikasi Jasma.");
           }
        }
      } catch (err) {
        console.error("Import error:", err);
        alert("Gagal memproses file. Pastikan file berformat JSON.");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  const executeReset = async () => {
    await updateSettings({ 
      ...DEFAULT_SETTINGS, 
      lastRefresh: Date.now() 
    });
    setShowResetModal(false);
    alert("Sistem berhasil direset ke pengaturan pabrik.");
  };

  return (
    <div className="max-w-3xl space-y-6 pb-20">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 font-sans flex items-center gap-2">
           <Database className="w-6 h-6 text-blue-600" /> Sistem & Database
        </h2>
        <p className="text-gray-500 mt-1">Kelola refresh display secara remote, cadangkan data (backup), atau pulihkan data (restore).</p>
      </div>
      
      {/* 1. Refresh Display */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 md:items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-green-500" /> Refresh Display TV
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Jika layar TV mengalami error atau lag, klik tombol ini untuk memuat ulang layar secara sinkron dari jarak jauh.
          </p>
        </div>
        <button
          onClick={handleRefreshDisplay}
          className="shrink-0 flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4" /> REFRESH TV
        </button>
      </div>

      {/* 2. Import / Export */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
          <Database className="w-5 h-5 text-blue-500" /> Backup & Restore Database
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Sangat disarankan untuk mem-backup pengaturan sebelum melakukan perubahan besar.<br/>
          (Pengaturan terdiri dari Jadwal, Desain, dan Konfigurasi Tulisan Berjalan)
        </p>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold py-2.5 px-6 rounded-lg transition-colors border border-blue-200"
          >
            <Download className="w-4 h-4" /> EKSPORT (BACKUP)
          </button>

          <label className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 text-purple-700 font-bold py-2.5 px-6 rounded-lg transition-colors border border-purple-200 cursor-pointer">
            <Upload className="w-4 h-4" /> IMPORT (RESTORE)
            <input 
              type="file" 
              accept="application/json" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImport}
            />
          </label>
        </div>
        {importStatus && <p className="mt-4 font-semibold text-green-600 text-sm">{importStatus}</p>}
      </div>

      {/* 3. Reset System */}
      <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-100 flex flex-col md:flex-row gap-6 md:items-center justify-between mt-12">
        <div>
          <h3 className="text-lg font-bold text-red-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" /> Reset Pabrik (Factory Reset)
          </h3>
          <p className="text-sm text-red-600/80 mt-1">
            Bahaya: Ini akan menghapus semua konfigurasi custom, jadwal, warna yang telah dibuat dan mengembalikannya ke pengaturan default bawaan.
          </p>
        </div>
        <button
          onClick={() => setShowResetModal(true)}
          className="shrink-0 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm"
        >
          <ShieldAlert className="w-4 h-4" /> RESET SISTEM
        </button>
      </div>

      {/* Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full border border-gray-100 animate-in fade-in zoom-in duration-200 text-center">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-black text-gray-900 mb-2">Yakin Ingin Reset?</h2>
            <p className="text-gray-600 mb-2 font-medium">Semua data dan pengaturan custom akan hilang secara permanen dan dikembalikan ke awal.</p>
            <div className="bg-red-50 text-red-800 text-sm p-3 rounded-lg mb-6 font-semibold border border-red-100">
              Apakah kamu sudah meng-ekspor (Backup) database?
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-4 rounded-xl transition"
              >
                BELUM (BATALKAN & BACKUP DULU)
              </button>
              <button
                onClick={executeReset}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl transition shadow-lg shadow-red-200"
              >
                SUDAH (LANJUT RESET)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
