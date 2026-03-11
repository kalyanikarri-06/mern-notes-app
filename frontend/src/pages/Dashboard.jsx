import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Search, Trash2, Edit3, StickyNote, User, X,
  Check, Folder, Loader2, Clock, Save, LogOut, Pin, PinOff, Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CATEGORIES = ['Work', 'Personal', 'Ideas', 'Tasks', 'Study', 'Other'];

const CAT_COLORS = {
  Work:     'bg-blue-50   text-blue-600   border-blue-100',
  Personal: 'bg-purple-50 text-purple-600 border-purple-100',
  Ideas:    'bg-amber-50  text-amber-600  border-amber-100',
  Tasks:    'bg-green-50  text-green-600  border-green-100',
  Study:    'bg-rose-50   text-rose-600   border-rose-100',
  Other:    'bg-slate-50  text-slate-500  border-slate-100',
};

const CAT_DOT = {
  Work: 'bg-blue-500', Personal: 'bg-purple-500', Ideas: 'bg-amber-500',
  Tasks: 'bg-green-500', Study: 'bg-rose-500', Other: 'bg-slate-400',
};

const DATE_FILTERS = [
  { label: 'All Time',    value: 'all' },
  { label: 'Today',       value: 'today' },
  { label: 'Yesterday',   value: 'yesterday' },
  { label: 'Last 7 Days', value: 'week' },
  { label: 'Last 30 Days',value: 'month' },
  { label: 'This Year',   value: 'year' },
];

function isInDateRange(dateStr, filter) {
  if (filter === 'all') return true;
  const date = new Date(dateStr);
  const now = new Date();
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (filter === 'today') return date >= startOfDay(now);
  if (filter === 'yesterday') {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    return date >= startOfDay(yesterday) && date < startOfDay(now);
  }
  if (filter === 'week') {
    const week = new Date(now);
    week.setDate(now.getDate() - 7);
    return date >= week;
  }
  if (filter === 'month') {
    const month = new Date(now);
    month.setDate(now.getDate() - 30);
    return date >= month;
  }
  if (filter === 'year') {
    return date.getFullYear() === now.getFullYear();
  }
  return true;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dateFilter, setDateFilter] = useState('all');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [noteForm, setNoteForm] = useState({ id: null, title: '', content: '', category: 'Work' });

  const fetchNotes = async () => {
    try {
      const { data } = await api.get('/notes');
      setNotes(data);
    } catch { toast.error('Could not load notes'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotes(); }, []);

  const openNew = () => {
    setNoteForm({ id: null, title: '', content: '', category: 'Work' });
    setIsEditorOpen(true);
  };

  const openEdit = (n) => {
    setNoteForm({ id: n._id, title: n.title, content: n.content, category: n.category });
    setIsEditorOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { title: noteForm.title, content: noteForm.content, category: noteForm.category };
    try {
      if (noteForm.id) {
        const { data } = await api.put(`/notes/${noteForm.id}`, payload);
        setNotes(prev => prev.map(n => n._id === noteForm.id ? data : n));
        toast.success('Note updated');
      } else {
        const { data } = await api.post('/notes', payload);
        setNotes(prev => [data, ...prev]);
        toast.success('Note created');
      }
      setIsEditorOpen(false);
    } catch { toast.error('Failed to save note'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/notes/${id}`);
      setNotes(prev => prev.filter(n => n._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handlePin = async (id, e) => {
    e.stopPropagation();
    try {
      const { data } = await api.patch(`/notes/${id}/pin`);
      setNotes(prev => prev.map(n => n._id === id ? data : n));
    } catch { toast.error('Failed to toggle pin'); }
  };

  const allCategories = useMemo(() => {
    const base = new Set(['All', ...CATEGORIES]);
    notes.forEach(n => { if (n.category) base.add(n.category); });
    return Array.from(base);
  }, [notes]);

  const filteredNotes = useMemo(() => notes
    .filter(n => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q ||
        (n.title || '').toLowerCase().includes(q) ||
        (n.content || '').toLowerCase().includes(q);
      const matchCat = selectedCategory === 'All' || n.category === selectedCategory;
      const matchDate = isInDateRange(n.updatedAt, dateFilter);
      return matchSearch && matchCat && matchDate;
    })
    .sort((a, b) =>
      (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) ||
      new Date(b.updatedAt) - new Date(a.updatedAt)
    ),
  [notes, searchQuery, selectedCategory, dateFilter]);

  const countFor = (cat) => cat === 'All' ? notes.length : notes.filter(n => n.category === cat).length;
  const fmt = (iso) => !iso ? 'Syncing...' : new Date(iso).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-50 text-slate-500">
      <Loader2 className="animate-spin mb-2 text-indigo-600" size={32} />
      <p className="font-medium animate-pulse">Loading your workspace...</p>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">

      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 hidden md:flex flex-col shadow-sm">
        <div className="p-8 border-b border-slate-100 flex items-center gap-3">
          <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-xl shadow-indigo-200">
            <StickyNote size={24} strokeWidth={2.5} />
          </div>
          <h1 className="font-black text-2xl tracking-tight text-slate-800 italic">CloudNote</h1>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Categories */}
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-4 mt-2">
              Categories
            </p>
            <div className="space-y-1">
              {allCategories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all duration-300 group ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 translate-x-1'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
                  }`}>
                  <div className="flex items-center gap-3">
                    <Folder size={18} className={selectedCategory === cat ? 'text-white' : 'text-slate-300 group-hover:text-indigo-400'} />
                    <span className="font-bold text-sm tracking-tight">{cat}</span>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${
                    selectedCategory === cat ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {countFor(cat)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-100" />

          {/* Date Filters */}
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-4">
              Filter by Date
            </p>
            <div className="space-y-1">
              {DATE_FILTERS.map(({ label, value }) => (
                <button key={value} onClick={() => setDateFilter(value)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group ${
                    dateFilter === value
                      ? 'bg-indigo-50 text-indigo-600 font-black translate-x-1'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
                  }`}>
                  <Calendar size={16} className={dateFilter === value ? 'text-indigo-500' : 'text-slate-300 group-hover:text-indigo-400'} />
                  <span className="font-bold text-sm tracking-tight">{label}</span>
                  {dateFilter === value && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-indigo-500" />
                  )}
                </button>
              ))}
            </div>
          </div>

        </nav>

        {/* User card */}
        <div className="p-6 m-4 bg-slate-900 rounded-[2rem] text-white flex flex-col gap-3 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center ring-4 ring-slate-800">
              <User size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate opacity-90">{user?.name || user?.email}</p>
              <p className="text-[9px] font-bold opacity-40 uppercase tracking-widest">Active Member</p>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors mt-1">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="h-24 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between gap-6 sticky top-0 z-10">
          <div className="flex-1 max-w-2xl relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input type="text" placeholder="Search by keyword, tag or date..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-slate-100/50 border-2 border-transparent rounded-[1.5rem] text-sm font-medium focus:ring-0 focus:border-indigo-500 focus:bg-white transition-all outline-none shadow-inner" />
          </div>

          {/* Active filter badge */}
          {dateFilter !== 'all' && (
            <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-2xl border border-indigo-100">
              <Calendar size={14} />
              <span className="text-xs font-black">
                {DATE_FILTERS.find(d => d.value === dateFilter)?.label}
              </span>
              <button onClick={() => setDateFilter('all')}
                className="ml-1 hover:text-indigo-800 transition-colors">
                <X size={14} />
              </button>
            </div>
          )}

          <button onClick={openNew}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-[1.5rem] flex items-center gap-3 text-sm font-black transition-all shadow-xl shadow-indigo-100 active:scale-95 group">
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            <span>Create Note</span>
          </button>
        </header>

        {/* Notes Grid */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          {filteredNotes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300">
              <div className="bg-white p-12 rounded-[3rem] shadow-xl shadow-slate-200/50 mb-8 border border-slate-100">
                <StickyNote size={80} strokeWidth={1} className="text-indigo-100" />
              </div>
              <h2 className="text-2xl font-black text-slate-800">No notes found</h2>
              <p className="text-sm font-medium text-slate-400 mt-2 max-w-[240px] text-center leading-relaxed">
                {dateFilter !== 'all'
                  ? `No notes for "${DATE_FILTERS.find(d => d.value === dateFilter)?.label}". Try a different date range.`
                  : 'Start typing your first note to sync it with your private cloud.'}
              </p>
              {dateFilter !== 'all' ? (
                <button onClick={() => setDateFilter('all')}
                  className="mt-8 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-8 py-4 rounded-[1.5rem] flex items-center gap-3 text-sm font-black transition-all">
                  <X size={18} /> Clear Date Filter
                </button>
              ) : (
                <button onClick={openNew}
                  className="mt-8 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-[1.5rem] flex items-center gap-3 text-sm font-black shadow-xl shadow-indigo-100 active:scale-95">
                  <Plus size={20} /> Create your first note
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Results count */}
              <div className="mb-6 flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                <span>{filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}</span>
                {dateFilter !== 'all' && (
                  <span className="text-indigo-400">
                    · {DATE_FILTERS.find(d => d.value === dateFilter)?.label}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredNotes.map(note => (
                  <div key={note._id} onClick={() => openEdit(note)}
                    className="group bg-white border border-slate-200 rounded-[2rem] p-7 hover:shadow-2xl hover:shadow-indigo-100/50 hover:border-indigo-200 transition-all duration-300 flex flex-col cursor-pointer relative overflow-hidden">
                    {note.isPinned && (
                      <div className="absolute top-4 left-4 text-indigo-400">
                        <Pin size={13} fill="currentColor" />
                      </div>
                    )}
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button onClick={e => handlePin(note._id, e)}
                        className={`p-2.5 rounded-xl transition-all shadow-sm ${
                          note.isPinned
                            ? 'bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white'
                            : 'bg-slate-50 text-slate-400 hover:bg-slate-200'
                        }`}>
                        {note.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                      </button>
                      <button onClick={e => handleDelete(note._id, e)}
                        className="p-2.5 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all shadow-sm">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className={`w-2 h-2 rounded-full ${CAT_DOT[note.category] || CAT_DOT.Other}`} />
                      <span className={`text-[10px] font-black uppercase tracking-[0.15em] px-3 py-1 rounded-full border ${CAT_COLORS[note.category] || CAT_COLORS.Other}`}>
                        {note.category || 'General'}
                      </span>
                    </div>
                    <h3 className="font-black text-slate-800 mb-3 text-lg leading-tight line-clamp-2 tracking-tight">
                      {note.title || 'Untitled Note'}
                    </h3>
                    <p className="text-sm text-slate-500 line-clamp-4 flex-1 mb-6 leading-relaxed font-medium">
                      {note.content}
                    </p>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 pt-5 border-t border-slate-50 mt-auto">
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-slate-300" />
                        <span className="tabular-nums">{fmt(note.updatedAt)}</span>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg text-slate-300 group-hover:text-indigo-500 transition-colors">
                        <Edit3 size={14} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-50 flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/20">
            <div className="p-8 pb-4 flex items-center justify-between border-b border-slate-50">
              <div className="flex items-center gap-4">
                <div className="bg-slate-100 p-3 rounded-2xl text-indigo-600"><Edit3 size={24} /></div>
                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                    {noteForm.id ? 'Update Note' : 'Draft New Note'}
                  </h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Private Workspace Sync</p>
                </div>
              </div>
              <button onClick={() => setIsEditorOpen(false)}
                className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400 hover:text-slate-800">
                <X size={24} />
              </button>
            </div>
            <form className="flex-1 flex flex-col p-8 pt-6 overflow-y-auto gap-6" onSubmit={handleSave}>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Note Heading</label>
                <input required autoFocus value={noteForm.title}
                  onChange={e => setNoteForm({ ...noteForm, title: e.target.value })}
                  placeholder="The main idea..."
                  className="w-full text-3xl font-black border-none focus:ring-0 placeholder:text-slate-200 text-slate-800 bg-transparent py-0 outline-none" />
              </div>
              <div className="border-y border-slate-50 py-4 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Category Tag</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {CATEGORIES.map(cat => (
                    <button key={cat} type="button"
                      onClick={() => setNoteForm({ ...noteForm, category: cat })}
                      className={`px-4 py-2 rounded-2xl text-xs font-black border transition-all ${
                        noteForm.category === cat
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200'
                          : `${CAT_COLORS[cat] || 'bg-slate-50 text-slate-500 border-slate-100'} hover:border-indigo-300`
                      }`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 space-y-2 flex flex-col">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Your Deep Thoughts</label>
                <textarea required value={noteForm.content}
                  onChange={e => setNoteForm({ ...noteForm, content: e.target.value })}
                  placeholder="Type your notes here. They will be saved and secured automatically..."
                  className="w-full flex-1 min-h-[280px] border-none focus:ring-0 resize-none leading-relaxed text-slate-600 text-lg font-medium placeholder:text-slate-200 bg-transparent py-0 outline-none" />
              </div>
              <div className="pt-4 flex justify-between items-center border-t border-slate-50">
                <p className="text-[10px] font-bold text-slate-300 italic flex items-center gap-2">
                  <Check size={12} className="text-green-400" /> Auto-sync enabled
                </p>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setIsEditorOpen(false)}
                    className="px-6 py-4 rounded-[1.75rem] text-sm font-black text-slate-400 hover:bg-slate-50 transition-all">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="px-10 py-4 rounded-[1.75rem] text-sm font-black text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 shadow-2xl shadow-indigo-200 flex items-center gap-3 transition-all active:scale-95">
                    {saving ? <Loader2 size={18} className="animate-spin" /> : noteForm.id ? <Save size={18} strokeWidth={3} /> : <Plus size={18} strokeWidth={3} />}
                    <span>{saving ? 'Saving...' : noteForm.id ? 'Upload Changes' : 'Upload Note'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}