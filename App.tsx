import React, { useState } from 'react';
import { TextbookLibrary } from './components/TextbookLibrary';
import { GeneratorStudio } from './components/GeneratorStudio';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';
import { BookOpen, BrainCircuit, UserCircle2 } from 'lucide-react';
import { APP_NAME } from './constants';
import { User, SavedContent, Textbook, GenerationResult } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'library' | 'generator' | 'profile'>('library');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // App State "Database"
  const [userTextbooks, setUserTextbooks] = useState<Textbook[]>([]);
  const [savedContent, setSavedContent] = useState<SavedContent[]>([]);

  // Auth Handlers
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setActiveTab('library');
  };

  const handleLogout = () => {
    setUser(null);
    setMobileMenuOpen(false);
  };

  // Content Handlers
  const handleUploadTextbook = (book: Textbook) => {
    setUserTextbooks(prev => [book, ...prev]);
  };

  const handleSaveContent = (result: GenerationResult, title: string) => {
    const newItem: SavedContent = {
        ...result,
        id: `gen-${Date.now()}`,
        title: title || `Untitled Generation`,
        createdAt: Date.now()
    };
    setSavedContent(prev => [newItem, ...prev]);
  };

  const handleDeleteContent = (id: string) => {
    setSavedContent(prev => prev.filter(item => item.id !== id));
  };


  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-purple-200">
      
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-purple-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="bg-gradient-to-br from-purple-600 to-pink-500 p-2 rounded-lg text-white">
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-700 to-pink-600 hidden sm:block">
                  {APP_NAME}
                </span>
              </div>
            </div>

            {/* Desktop Tabs */}
            <div className="hidden sm:flex sm:items-center sm:space-x-8">
              <button
                onClick={() => setActiveTab('library')}
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200 ${
                  activeTab === 'library'
                    ? 'border-purple-600 text-purple-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Textbook Library
              </button>
              <button
                onClick={() => setActiveTab('generator')}
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200 ${
                  activeTab === 'generator'
                    ? 'border-pink-500 text-purple-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <BrainCircuit className="w-4 h-4 mr-2" />
                Generator Studio
              </button>
            </div>

            {/* User Profile Button */}
            <div className="flex items-center">
                <button 
                    onClick={() => setActiveTab('profile')}
                    className={`flex items-center gap-2 p-1 pl-2 pr-3 rounded-full border transition-all ${
                        activeTab === 'profile' 
                        ? 'bg-purple-50 border-purple-200' 
                        : 'border-transparent hover:bg-slate-100'
                    }`}
                >
                    <img 
                        src={user.avatarUrl} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full bg-slate-200"
                    />
                    <span className="text-sm font-medium text-slate-700 hidden md:block">{user.name}</span>
                </button>
                
                {/* Mobile menu button */}
                <div className="flex items-center sm:hidden ml-4">
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-purple-500"
                >
                    <span className="sr-only">Open main menu</span>
                    {/* Hamburger Icon */}
                    <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-white border-b border-slate-100 animate-fade-in">
            <div className="pt-2 pb-3 space-y-1">
              <button
                onClick={() => { setActiveTab('library'); setMobileMenuOpen(false); }}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium w-full text-left ${
                  activeTab === 'library'
                    ? 'bg-purple-50 border-purple-500 text-purple-700'
                    : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                Textbook Library
              </button>
              <button
                onClick={() => { setActiveTab('generator'); setMobileMenuOpen(false); }}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium w-full text-left ${
                  activeTab === 'generator'
                    ? 'bg-pink-50 border-pink-500 text-pink-700'
                    : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                Generator Studio
              </button>
              <button
                onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium w-full text-left ${
                  activeTab === 'profile'
                    ? 'bg-purple-50 border-purple-500 text-purple-700'
                    : 'border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                My Profile
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'library' && (
          <TextbookLibrary 
            userTextbooks={userTextbooks} 
            onUploadTextbook={handleUploadTextbook} 
          />
        )}
        {activeTab === 'generator' && (
          <GeneratorStudio 
            onSaveToProfile={handleSaveContent} 
          />
        )}
        {activeTab === 'profile' && (
          <Profile 
            user={user} 
            savedContent={savedContent} 
            userTextbooks={userTextbooks}
            onLogout={handleLogout}
            onDeleteContent={handleDeleteContent}
          />
        )}
      </main>
    </div>
  );
}

export default App;