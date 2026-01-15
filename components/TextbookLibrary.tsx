import React, { useState } from 'react';
import { MOCK_TEXTBOOKS, MOCK_SUBJECTS } from '../constants';
import { BookOpen, Hash, Plus, Upload, X } from 'lucide-react';
import { Textbook } from '../types';

interface TextbookLibraryProps {
    userTextbooks: Textbook[];
    onUploadTextbook: (book: Textbook) => void;
}

export const TextbookLibrary: React.FC<TextbookLibraryProps> = ({ userTextbooks, onUploadTextbook }) => {
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Upload Form State
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newSubject, setNewSubject] = useState(MOCK_SUBJECTS[0].name);

  // Combine system mock books with user uploaded books
  const allBooks = [...userTextbooks, ...MOCK_TEXTBOOKS];

  const filteredBooks = activeFilter === 'All' 
    ? allBooks 
    : allBooks.filter(book => book.subject === activeFilter);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBook: Textbook = {
        id: `user-book-${Date.now()}`,
        title: newTitle,
        author: newAuthor,
        subject: newSubject,
        coverUrl: `https://picsum.photos/200/300?random=${Date.now()}`, // Mock cover
        description: "Uploaded by user."
    };
    onUploadTextbook(newBook);
    
    // Reset and close
    setNewTitle('');
    setNewAuthor('');
    setShowUploadModal(false);
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      
      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
                <div className="p-6 border-b border-purple-100 flex justify-between items-center bg-purple-50">
                    <h3 className="font-bold text-purple-900 flex items-center">
                        <Upload className="w-5 h-5 mr-2" /> Upload Textbook
                    </h3>
                    <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Book Title</label>
                        <input 
                            required 
                            value={newTitle}
                            onChange={e => setNewTitle(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" 
                            placeholder="e.g. Introduction to Psychology"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Author</label>
                        <input 
                            required 
                            value={newAuthor}
                            onChange={e => setNewAuthor(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" 
                            placeholder="e.g. Dr. Jane Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                        <select 
                            value={newSubject}
                            onChange={e => setNewSubject(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none bg-white"
                        >
                            {MOCK_SUBJECTS.map(s => (
                                <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="pt-2">
                         <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg transition-colors">
                            Add to Library
                         </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Subjects Table */}
      <section className="bg-white rounded-xl shadow-sm border border-purple-100 overflow-hidden">
        <div className="p-6 border-b border-purple-100 bg-purple-50/50 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-purple-900 flex items-center gap-2">
                    <Hash className="w-5 h-5 text-purple-600" />
                    Subjects
                </h2>
                <span className="text-sm text-purple-500 bg-white px-2 py-0.5 rounded-full border border-purple-100">{MOCK_SUBJECTS.length} Categories</span>
            </div>
            
            <button 
                onClick={() => setShowUploadModal(true)}
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all text-sm font-medium shadow-sm shadow-purple-200"
            >
                <Plus className="w-4 h-4 mr-2" />
                Upload New Textbook
            </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider border-b border-slate-100">
                <th className="px-6 py-4 font-semibold">Subject Name</th>
                <th className="px-6 py-4 font-semibold text-right">Books Available</th>
                <th className="px-6 py-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_SUBJECTS.map((sub) => {
                 // Calculate dynamic count based on user uploads too
                 const count = allBooks.filter(b => b.subject === sub.name).length;
                 return (
                    <tr key={sub.id} className="hover:bg-purple-50/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800">{sub.name}</td>
                    <td className="px-6 py-4 text-slate-600 text-right">{count}</td>
                    <td className="px-6 py-4 text-right">
                        <button 
                            onClick={() => setActiveFilter(sub.name)}
                            className={`text-sm font-medium px-3 py-1 rounded-full transition-colors ${
                                activeFilter === sub.name 
                                ? 'bg-purple-600 text-white' 
                                : 'text-purple-600 hover:bg-purple-100'
                            }`}
                        >
                            {activeFilter === sub.name ? 'Viewing' : 'View Books'}
                        </button>
                    </td>
                    </tr>
                 );
              })}
              <tr className="bg-slate-50/50">
                  <td className="px-6 py-3 font-medium text-slate-500">All Subjects</td>
                  <td className="px-6 py-3 text-slate-500 text-right">{allBooks.length}</td>
                  <td className="px-6 py-3 text-right">
                    <button 
                        onClick={() => setActiveFilter('All')}
                         className={`text-sm font-medium px-3 py-1 rounded-full transition-colors ${
                            activeFilter === 'All'
                            ? 'bg-purple-600 text-white' 
                            : 'text-purple-600 hover:bg-purple-100'
                        }`}
                    >
                        View All
                    </button>
                  </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Books Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-pink-500" />
            Library Content
            </h2>
            <span className="text-sm font-medium px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                {activeFilter}
            </span>
        </div>
        
        {filteredBooks.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                <p className="text-slate-400">No textbooks found for this subject.</p>
                <button onClick={() => setShowUploadModal(true)} className="mt-4 text-purple-600 font-medium hover:underline">Upload one?</button>
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
                <div key={book.id} className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 overflow-hidden flex flex-col h-full relative">
                 {/* Badge for user uploaded books */}
                 {userTextbooks.some(ub => ub.id === book.id) && (
                    <div className="absolute top-2 left-2 z-10 bg-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                        MY UPLOAD
                    </div>
                 )}
                
                <div className="h-48 overflow-hidden relative">
                    <img 
                    src={book.coverUrl} 
                    alt={book.title} 
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" 
                    />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-purple-700 shadow-sm">
                        {book.subject}
                    </div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                    <h3 className="font-bold text-lg text-slate-800 mb-1 line-clamp-1" title={book.title}>{book.title}</h3>
                    <p className="text-sm text-pink-500 font-medium mb-3">{book.author}</p>
                    <p className="text-slate-500 text-sm line-clamp-3 mb-4 flex-grow">{book.description}</p>
                    <button className="w-full mt-auto py-2 px-4 bg-slate-50 hover:bg-purple-50 text-purple-600 font-medium rounded-lg border border-purple-100 hover:border-purple-200 transition-colors">
                        Open Textbook
                    </button>
                </div>
                </div>
            ))}
            </div>
        )}
      </section>
    </div>
  );
};