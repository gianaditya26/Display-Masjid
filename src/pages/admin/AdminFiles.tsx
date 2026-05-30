import React, { useState, useEffect, useRef } from "react";
import { Trash2, File, Upload, Image as ImageIcon, Video, Music, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface AppFile {
  filename: string;
  url: string;
  size: number;
  createdAt: string;
}

export default function AdminFiles() {
  const [files, setFiles] = useState<AppFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      if (data.success) {
        setFiles(data.files.sort((a: AppFile, b: AppFile) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    } catch (err) {
      console.error("Failed to fetch files", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    setUploadStatus("Mengunggah...");
    
    const formData = new FormData();
    for (let i = 0; i < e.target.files.length; i++) {
        formData.append("file", e.target.files[i]);
        
        try {
            // Upload sequentially for simplicity, could be adapted for multiple if endpoint supports it, 
            // but currently /api/upload is .single('file')
            const uploadFormData = new FormData();
            uploadFormData.append("file", e.target.files[i]);
            
            const res = await fetch("/api/upload", {
                method: "POST",
                body: uploadFormData
            });
            await res.json();
        } catch (err) {
            console.error("Error uploading", err);
        }
    }
    
    setUploading(false);
    setUploadStatus("Berhasil diunggah");
    if (fileInputRef.current) fileInputRef.current.value = "";
    
    fetchFiles();
    
    setTimeout(() => setUploadStatus(""), 3000);
  };

  const handleDelete = async (filename: string) => {
    if (!confirm(`Hapus file ${filename}? File yang sedang digunakan di display mungkin tidak muncul.`)) return;
    
    try {
      const res = await fetch(`/api/upload/${filename}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        fetchFiles();
      } else {
        alert("Gagal menghapus file");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan.");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return <ImageIcon className="w-8 h-8 text-blue-500" />;
    if (['mp4', 'webm', 'mov'].includes(ext || '')) return <Video className="w-8 h-8 text-purple-500" />;
    if (['mp3', 'wav', 'ogg'].includes(ext || '')) return <Music className="w-8 h-8 text-amber-500" />;
    return <File className="w-8 h-8 text-gray-500" />;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Kelola File</h1>
          <p className="text-gray-500 mt-1">Daftar file media (gambar, video, audio) yang telah diunggah ke server.</p>
        </div>
        <div className="flex gap-3 items-center">
            <span className="text-sm font-medium text-green-600">{uploadStatus}</span>
            <button 
                onClick={fetchFiles}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                title="Muat Ulang"
            >
                <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <label className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Mengunggah...' : 'Unggah File'}</span>
                <input 
                    type="file" 
                    className="hidden" 
                    onChange={handleUpload}
                    disabled={uploading}
                    ref={fileInputRef}
                    multiple
                />
            </label>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading && files.length === 0 ? (
            <div className="p-12 text-center text-gray-500">Memuat data file...</div>
        ) : files.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
                <File className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>Belum ada file yang diunggah.</p>
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="px-6 py-4 font-semibold text-gray-700">File</th>
                            <th className="px-6 py-4 font-semibold text-gray-700">Ukuran</th>
                            <th className="px-6 py-4 font-semibold text-gray-700">Waktu Unggah</th>
                            <th className="px-6 py-4 font-semibold text-gray-700 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {files.map((file) => (
                            <tr key={file.filename} className="hover:bg-gray-50/50 transition">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200 overflow-hidden">
                                            {file.filename.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                                <img src={file.url} alt={file.filename} className="w-full h-full object-cover" />
                                            ) : (
                                                getFileIcon(file.filename)
                                            )}
                                        </div>
                                        <div className="max-w-[200px] sm:max-w-xs md:max-w-md truncate">
                                            <a href={file.url} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:underline">
                                                {file.filename}
                                            </a>
                                            <p className="text-xs text-gray-400 font-mono mt-1 w-full truncate">{file.url}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                    {formatFileSize(file.size)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600 text-sm">
                                    {formatDistanceToNow(new Date(file.createdAt), { addSuffix: true, locale: id })}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(window.location.origin + file.url);
                                            alert("URL disalin: " + window.location.origin + file.url);
                                        }}
                                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition mr-2"
                                        title="Salin URL"
                                    >
                                        Salin URL
                                    </button>
                                    <button
                                        onClick={() => handleDelete(file.filename)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                        title="Hapus"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    </div>
  );
}
