import React, { useState } from 'react';
import { User, SavedContent, Textbook, GenerationResult } from '../types';
import { UserCircle2, BookOpen, Clock, Settings, LogOut, Trash2, Download, Play, Video } from 'lucide-react';
import { blobToBase64 } from '../services/gemini';

interface ProfileProps {
  user: User;
  savedContent: SavedContent[];
  userTextbooks: Textbook[];
  onLogout: () => void;
  onDeleteContent: (id: string) => void;
}

export const Profile: React.FC<ProfileProps> = ({ 
  user, 
  savedContent, 
  userTextbooks, 
  onLogout,
  onDeleteContent 
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'textbooks' | 'settings'>('content');

  // Simple download helper
  const handleDownload = (content: string, type: string) => {
    const link = document.createElement('a');
    link.href = content;
    link.download = `brainygen-${type}-${Date.now()}.${type === 'text' ? 'txt' : type === 'image' ? 'png' : type === 'video' ? 'mp4' : 'mp3'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header Card */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-purple-100 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/3"></div>
        
        <div className="relative">
          <img 
            src={user.avatarUrl} 
            alt={user.name} 
            className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-slate-100"
          />
          <div className="absolute bottom-0 right-0 bg-green-500 w-5 h-5 rounded-full border-2 border-white"></div>
        </div>
        
        <div className="text-center md:text-left flex-grow z-10">
          <h1 className="text-3xl font-bold text-slate-900">{user.name}</h1>
          <p className="text-slate-500 font-medium">{user.email}</p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
             <div className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm font-medium flex items-center">
                <Clock className="w-3 h-3 mr-2" />
                Joined {user.joinedDate}
             </div>
             <div className="bg-pink-50 text-pink-700 px-3 py-1 rounded-full text-sm font-medium">
                {userTextbooks.length} Textbooks Uploaded
             </div>
             <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                {savedContent.length} Generations
             </div>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="flex items-center px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors z-10 font-medium"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </button>
      </div>

      {/* Tabs & Content */}
      <div className="bg-white rounded-xl shadow-sm border border-purple-100 overflow-hidden min-h-[500px]">
        <div className="flex border-b border-purple-100 overflow-x-auto">
          <button
            onClick={() => setActiveTab('content')}
            className={`px-8 py-4 font-medium text-sm transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'content' ? 'border-purple-600 text-purple-700 bg-purple-50/30' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Generated Materials
          </button>
          <button
            onClick={() => setActiveTab('textbooks')}
            className={`px-8 py-4 font-medium text-sm transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'textbooks' ? 'border-purple-600 text-purple-700 bg-purple-50/30' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            My Textbooks
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-8 py-4 font-medium text-sm transition-colors whitespace-nowrap border-b-2 ${
              activeTab === 'settings' ? 'border-purple-600 text-purple-700 bg-purple-50/30' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Settings
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'content' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Saved Generations</h2>
              {savedContent.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8 text-slate-300" />
                  </div>
                  <p>You haven't saved any generated content yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedContent.map(item => (
                    <div key={item.id} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden group hover:shadow-md transition-shadow">
                      {/* Preview Area */}
                      <div className="h-40 bg-slate-200 flex items-center justify-center relative overflow-hidden">
                         {item.type === 'image' && (
                           <img src={item.content} alt={item.title} className="w-full h-full object-cover" />
                         )}
                         {item.type === 'video' && (
                            <div className="flex flex-col items-center text-slate-500">
                                <Video className="w-10 h-10 mb-2" />
                                <span className="text-xs font-mono">VIDEO PREVIEW</span>
                            </div>
                         )}
                         {item.type === 'audio' && (
                            <div className="w-full h-full bg-purple-100 flex items-center justify-center">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                                    <Play className="w-5 h-5 text-purple-600 ml-1" />
                                </div>
                            </div>
                         )}
                         {item.type === 'text' && (
                            <div className="p-4 text-[10px] text-slate-400 overflow-hidden text-left h-full w-full bg-white">
                                {item.content}
                            </div>
                         )}
                      </div>

                      <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                           <div>
                                <h3 className="font-bold text-slate-800 truncate pr-2" title={item.title}>{item.title}</h3>
                                <p className="text-xs text-slate-500 uppercase">{item.type} • {new Date(item.createdAt).toLocaleDateString()}</p>
                           </div>
                        </div>
                        
                        <div className="flex gap-2 mt-4">
                            <button 
                                onClick={() => handleDownload(item.content, item.type)}
                                className="flex-1 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-purple-600 transition-colors flex items-center justify-center"
                            >
                                <Download className="w-3 h-3 mr-1" /> Save
                            </button>
                            <button 
                                onClick={() => onDeleteContent(item.id)}
                                className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'textbooks' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-800 mb-4">My Uploaded Textbooks</h2>
               {userTextbooks.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <p>No textbooks uploaded yet.</p>
                  <p className="text-sm">Go to the Library tab to upload one!</p>
                </div>
              ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {userTextbooks.map(book => (
                        <div key={book.id} className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                            <div className="h-40 bg-slate-200 relative overflow-hidden">
                                <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover opacity-90" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                                    <span className="text-white text-xs font-bold bg-purple-600/80 px-2 py-1 rounded backdrop-blur-sm">{book.subject}</span>
                                </div>
                            </div>
                            <div className="p-4 flex-grow">
                                <h4 className="font-bold text-slate-800 line-clamp-1 mb-1">{book.title}</h4>
                                <p className="text-xs text-slate-500 mb-2">{book.author}</p>
                            </div>
                        </div>
                    ))}
                 </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-xl">
               <h2 className="text-lg font-bold text-slate-800 mb-6">Preferences</h2>
               
               <div className="space-y-6">
                 <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div>
                        <h4 className="font-medium text-slate-900">Email Notifications</h4>
                        <p className="text-sm text-slate-500">Receive updates about your generations</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={user.preferences.emailNotifications} readOnly className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                 </div>

                 <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div>
                        <h4 className="font-medium text-slate-900">Auto-Save Content</h4>
                        <p className="text-sm text-slate-500">Automatically save generated results to profile</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={user.preferences.autoSave} readOnly className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                 </div>

                 <div className="pt-6 border-t border-slate-100">
                    <button className="text-red-500 text-sm font-medium hover:text-red-600">Delete Account</button>
                 </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};