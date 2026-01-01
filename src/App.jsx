import React, { useState, useEffect } from 'react';
import { Lock, CreditCard, FileText, Link as LinkIcon, PlusCircle, Trash2, Loader2, LogOut, ShieldCheck, Eye, EyeOff, Download, FileCode, Search, X } from 'lucide-react';
import './index.css';

const App = () => {
  const CLOUD_NAME = "YOUR_CLOUD_NAME"; 
  const UPLOAD_PRESET = "my_vault_preset";

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [savedPin, setSavedPin] = useState(localStorage.getItem('vault_pin') || '');
  const [activeTab, setActiveTab] = useState('parollar');
  const [showValues, setShowValues] = useState({});
  const [previewItem, setPreviewItem] = useState(null); // Kattalashtirib ko'rish uchun holat
  
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('my_vault_ultra_v3');
    return saved ? JSON.parse(saved) : { parollar: [], kartalar: [], hujjatlar: [], havolalar: [] };
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newEntry, setNewEntry] = useState({ title: '', value: '', fileUrl: '', fileName: '', fileType: '' });

  useEffect(() => {
    localStorage.setItem('my_vault_ultra_v3', JSON.stringify(data));
  }, [data]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (!savedPin && pin.length >= 4) {
      localStorage.setItem('vault_pin', pin);
      setSavedPin(pin);
      setIsAuthenticated(true);
    } else if (pin === savedPin) {
      setIsAuthenticated(true);
    } else {
      alert("PIN xato!");
      setPin('');
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
        method: "POST",
        body: formData
      });
      const resData = await res.json();
      
      setNewEntry(prev => ({ 
        ...prev, 
        fileUrl: resData.secure_url,
        fileName: file.name,
        fileType: file.type
      }));
    } catch (err) {
      alert("Fayl yuklashda xato!");
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    if (newEntry.title) {
      setData({ ...data, [activeTab]: [...data[activeTab], { ...newEntry, id: Date.now() }] });
      setNewEntry({ title: '', value: '', fileUrl: '', fileName: '', fileType: '' });
      setIsModalOpen(false);
    }
  };

  const isImage = (url) => {
    return url && (url.match(/\.(jpeg|jpg|gif|png|webp|svg)$/) != null || url.includes("image/upload"));
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-sans">
        <div className="bg-[#1e293b] p-8 rounded-[2.5rem] shadow-2xl w-full max-w-sm border border-slate-700 text-center">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/20">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <h2 className="text-white text-2xl font-bold mb-2">PIN kiring</h2>
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input 
              type="password" 
              maxLength="4"
              className="w-full bg-[#0f172a] border border-slate-700 p-4 rounded-2xl text-center text-white text-3xl tracking-[1rem] outline-none focus:border-blue-500"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              autoFocus
            />
            <button type="submit" className="w-full p-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold transition-all">KIRISH</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 md:p-8 font-sans">
      <header className="max-w-6xl mx-auto mb-8 flex justify-between items-center bg-[#1e293b] p-6 rounded-[2rem] border border-slate-800">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="text-blue-500" /> MyVault Pro
        </h1>
        <button onClick={() => setIsAuthenticated(false)} className="p-3 bg-slate-800 rounded-xl hover:text-red-500 transition-all border border-slate-700">
          <LogOut size={20} />
        </button>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
        <nav className="space-y-3">
          {[
            { id: 'parollar', name: 'Parollar', icon: <Lock size={20}/> },
            { id: 'kartalar', name: 'Kartalar', icon: <CreditCard size={20}/> },
            { id: 'hujjatlar', name: 'Hujjatlar', icon: <FileText size={20}/> },
            { id: 'havolalar', name: 'Havolalar', icon: <LinkIcon size={20}/> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all ${
                activeTab === item.id ? 'bg-blue-600 border-blue-400 text-white' : 'bg-[#1e293b] border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center space-x-3">{item.icon} <span className="font-medium">{item.name}</span></div>
              <span className="bg-black/20 px-2 rounded-lg text-xs">{data[item.id].length}</span>
            </button>
          ))}
          <button onClick={() => setIsModalOpen(true)} className="w-full p-5 mt-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg transition-all">+ Qo'shish</button>
        </nav>

        <main className="md:col-span-3 space-y-4">
          {data[activeTab].map((item) => (
            <div key={item.id} className="bg-[#1e293b] p-4 rounded-3xl border border-slate-800 flex items-center justify-between group hover:border-blue-500/50 transition-all">
              <div className="flex items-center space-x-4">
                <div 
                  className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => item.fileUrl && setPreviewItem(item)}
                >
                  {isImage(item.fileUrl) ? (
                    <img src={item.fileUrl} className="w-full h-full object-cover" alt="thumb" />
                  ) : (
                    <FileCode size={24} className="text-blue-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-white font-bold">{item.title}</h3>
                  <p className="text-slate-400 text-xs font-mono truncate max-w-[200px]">
                    {activeTab === 'parollar' && !showValues[item.id] ? "••••••••" : item.value || item.fileName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {item.fileUrl && (
                  <>
                    <button onClick={() => setPreviewItem(item)} className="p-3 bg-blue-600/10 text-blue-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all">
                      <Search size={18} />
                    </button>
                    <a href={item.fileUrl} target="_blank" rel="noreferrer" className="p-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-all">
                      <Download size={18} />
                    </a>
                  </>
                )}
                <button onClick={() => setData({...data, [activeTab]: data[activeTab].filter(i => i.id !== item.id)})} className="p-3 text-slate-500 hover:text-red-500">
                  <Trash2 size={18}/>
                </button>
              </div>
            </div>
          ))}
        </main>
      </div>

      {/* --- 🖼️ TOMOSHA QILISH MODALI (Lightbox) --- */}
      {previewItem && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
          <div className="absolute top-6 right-6 flex gap-4">
            <a href={previewItem.fileUrl} target="_blank" rel="noreferrer" className="p-3 bg-white/10 rounded-full text-white hover:bg-blue-600 transition-all">
              <Download size={24} />
            </a>
            <button onClick={() => setPreviewItem(null)} className="p-3 bg-white/10 rounded-full text-white hover:bg-red-600 transition-all">
              <X size={24} />
            </button>
          </div>
          
          <div className="max-w-5xl w-full flex flex-col items-center">
            {isImage(previewItem.fileUrl) ? (
              <img src={previewItem.fileUrl} className="max-h-[85vh] rounded-xl shadow-2xl object-contain border border-white/10" alt="full" />
            ) : (
              <div className="bg-slate-800 p-16 rounded-[3rem] text-center border border-slate-700">
                <FileCode size={80} className="text-blue-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-4">{previewItem.fileName}</h2>
                <a href={previewItem.fileUrl} target="_blank" rel="noreferrer" className="bg-blue-600 px-8 py-3 rounded-xl font-bold text-white hover:bg-blue-500 transition-all inline-block">Faylni ochish</a>
              </div>
            )}
            <div className="mt-4 text-center">
              <p className="text-white text-lg font-bold">{previewItem.title}</p>
              <p className="text-slate-400 text-sm">{previewItem.fileName}</p>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL: YANGI QO'SHISH --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-[#1e293b] border border-slate-700 p-8 rounded-[3rem] w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6">Yangi {activeTab}</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Sarlavha (masalan: Passport)" className="w-full bg-[#0f172a] border border-slate-700 p-4 rounded-2xl text-white outline-none focus:border-blue-500" value={newEntry.title} onChange={(e) => setNewEntry({...newEntry, title: e.target.value})} />
              
              {activeTab !== 'hujjatlar' && (
                <textarea placeholder="Ma'lumot" className="w-full bg-[#0f172a] border border-slate-700 p-4 rounded-2xl text-white outline-none h-24 focus:border-blue-500" value={newEntry.value} onChange={(e) => setNewEntry({...newEntry, value: e.target.value})} />
              )}

              {activeTab === 'hujjatlar' && (
                <div className="border-2 border-dashed border-slate-700 p-8 rounded-3xl text-center bg-[#0f172a] hover:border-blue-500 transition-all">
                  {loading ? <Loader2 className="animate-spin mx-auto text-blue-500" /> : newEntry.fileUrl ? (
                    <div className="text-emerald-400 font-bold">✅ Fayl yuklandi!</div>
                  ) : (
                    <label className="cursor-pointer">
                      <PlusCircle className="mx-auto mb-2 text-slate-500" size={40} />
                      <span className="text-xs text-slate-500 block">Rasm yoki fayl tanlang</span>
                      <input type="file" className="hidden" onChange={(e) => handleFileUpload(e.target.files[0])} />
                    </label>
                  )}
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 p-4 rounded-2xl bg-slate-800 text-white font-bold">Bekor qilish</button>
                <button onClick={addItem} className="flex-1 p-4 rounded-2xl bg-blue-600 text-white font-bold">Saqlash</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;