import { RotateCcw, Plus, X, Sparkles, Palette, GripVertical } from "lucide-react";
import { useState, useEffect } from "react";
import ShortcutCard from "./components/ShortcutCard";
import useChromeStorage from "./hooks/useChromeStorage";
import { Shortcut } from "./types";
import { getRandomColor, normalizeUrl } from "./utils/helpers";

const BACKGROUND_OPTIONS = [
  { id: 'purple', name: 'Purple Dream', gradient: 'from-slate-900 via-purple-900 to-slate-900' },
  { id: 'blue', name: 'Ocean Blue', gradient: 'from-slate-900 via-blue-900 to-slate-900' },
  { id: 'green', name: 'Forest Green', gradient: 'from-slate-900 via-green-900 to-slate-900' },
  { id: 'red', name: 'Sunset Red', gradient: 'from-slate-900 via-red-900 to-slate-900' },
  { id: 'pink', name: 'Rose Pink', gradient: 'from-slate-900 via-pink-900 to-slate-900' },
  { id: 'indigo', name: 'Midnight Indigo', gradient: 'from-slate-900 via-indigo-900 to-slate-900' },
  { id: 'dark', name: 'Dark Night', gradient: 'from-gray-900 via-slate-900 to-gray-900' },
  { id: 'teal', name: 'Teal Wave', gradient: 'from-slate-900 via-teal-900 to-slate-900' },
];

export default function App() {
  const DEFAULT_SHORTCUTS: Shortcut[] = [
    { id: 'chatgpt', name: 'ChatGPT', url: 'https://chat.openai.com', color: 'from-green-500 to-emerald-600' },
    { id: 'claude', name: 'Claude', url: 'https://claude.ai', color: 'from-orange-500 to-amber-600' },
    { id: 'perplexity', name: 'Perplexity', url: 'https://www.perplexity.ai', color: 'from-blue-500 to-cyan-600' },
  ];

  const { value: shortcuts, setValue: setShortcuts } = useChromeStorage<Shortcut[]>('ai_shortcuts', DEFAULT_SHORTCUTS);
  const { value: bgTheme, setValue: setBgTheme } = useChromeStorage<string>('bg_theme', 'purple');
  const [editing, setEditing] = useState<Shortcut | null>(null);
  const [form, setForm] = useState({ name: '', url: '', color: '' });
  const [showEditor, setShowEditor] = useState(false);
  const [showBgPicker, setShowBgPicker] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  useEffect(() => {
    if (editing) {
      setForm({ name: editing.name, url: editing.url, color: editing.color || '' });
      setShowEditor(true);
    }
  }, [editing]);

  function handleAdd() {
    setEditing({ id: '', name: '', url: '', color: getRandomColor() });
    setForm({ name: '', url: '', color: getRandomColor() });
    setShowEditor(true);
  }

  function handleSave() {
    const cleanUrl = normalizeUrl(form.url);
    if (!form.name.trim() || !cleanUrl) {
      alert('Please provide both name and valid URL');
      return;
    }

    if (editing && editing.id) {
      setShortcuts(shortcuts.map(s => 
        s.id === editing.id 
          ? { ...s, name: form.name, url: cleanUrl, color: form.color || s.color } 
          : s
      ));
    } else {
      const id = `s_${Date.now()}`;
      setShortcuts([{ id, name: form.name, url: cleanUrl, color: form.color }, ...shortcuts]);
    }
    
    handleCancel();
  }

  function handleCancel() {
    setEditing(null);
    setForm({ name: '', url: '', color: '' });
    setShowEditor(false);
  }

  function handleDelete(id: string) {
    if (confirm('Delete this shortcut?')) {
      setShortcuts(shortcuts.filter(s => s.id !== id));
    }
  }

  function handleEdit(item: Shortcut) {
    setEditing(item);
  }

  function handleReset() {
    if (confirm('Reset to default shortcuts? This will delete all your custom shortcuts.')) {
      setShortcuts(DEFAULT_SHORTCUTS);
    }
  }

  // Drag and Drop handlers
  function handleDragStart(e: React.DragEvent, id: string) {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    // Add a slight delay to allow the drag preview to render
    setTimeout(() => {
      e.currentTarget.classList.add('opacity-50');
    }, 0);
  }

  function handleDragEnd(e: React.DragEvent) {
    e.currentTarget.classList.remove('opacity-50');
    setDraggedId(null);
    setDragOverId(null);
  }

  function handleDragOver(e: React.DragEvent, id: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedId !== id) {
      setDragOverId(id);
    }
  }

  function handleDragLeave() {
    setDragOverId(null);
  }

  function handleDrop(e: React.DragEvent, dropId: string) {
    e.preventDefault();
    
    if (!draggedId || draggedId === dropId) {
      setDragOverId(null);
      return;
    }

    const draggedIndex = shortcuts.findIndex(s => s.id === draggedId);
    const dropIndex = shortcuts.findIndex(s => s.id === dropId);

    if (draggedIndex === -1 || dropIndex === -1) return;

    const newShortcuts = [...shortcuts];
    const [draggedItem] = newShortcuts.splice(draggedIndex, 1);
    newShortcuts.splice(dropIndex, 0, draggedItem);

    setShortcuts(newShortcuts);
    setDragOverId(null);
  }

  const colorOptions = [
    'from-purple-500 to-pink-500',
    'from-blue-500 to-cyan-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
    'from-pink-500 to-rose-500',
    'from-teal-500 to-green-500',
    'from-yellow-500 to-orange-500',
  ];

  const currentBg = BACKGROUND_OPTIONS.find(bg => bg.id === bgTheme)?.gradient || BACKGROUND_OPTIONS[0].gradient;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentBg} text-white p-6`}>
      {/* Header */}
      <header className="w-full mx-auto mb-8 px-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              Chromepage
            </h1>
            <p className="text-gray-400">Your dashboard to kickstart right off the mark</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowBgPicker(!showBgPicker)}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl transition-colors border border-white/10"
              title="Change Background"
            >
              <Palette className="w-4 h-4" />
              Theme
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl transition-colors border border-white/10"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl transition-all shadow-lg hover:shadow-xl font-semibold"
            >
              <Plus className="w-5 h-5" />
              Add Shortcut
            </button>
          </div>
        </div>

        {/* Background Picker Dropdown */}
        {showBgPicker && (
          <div className="mt-4 bg-slate-800/95 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
            <h3 className="text-sm font-medium text-gray-300 mb-3">Choose Background Theme</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {BACKGROUND_OPTIONS.map(bg => (
                <button
                  key={bg.id}
                  onClick={() => {
                    setBgTheme(bg.id);
                    setShowBgPicker(false);
                  }}
                  className={`relative group`}
                >
                  <div className={`h-20 rounded-xl bg-gradient-to-br ${bg.gradient} transition-all ${
                    bgTheme === bg.id 
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-105' 
                      : 'hover:scale-105'
                  }`}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-medium text-white/90">{bg.name}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editing?.id ? 'Edit Shortcut' : 'New Shortcut'}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. ChatGPT"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-500"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  URL
                </label>
                <input
                  type="text"
                  value={form.url}
                  onChange={e => setForm({ ...form, url: e.target.value })}
                  placeholder="e.g. chat.openai.com"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Color Theme
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {colorOptions.map((color, idx) => (
                    <button
                      key={idx}
                      onClick={() => setForm({ ...form, color })}
                      className={`h-12 rounded-xl bg-gradient-to-br ${color} transition-all ${
                        form.color === color 
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' 
                          : 'hover:scale-105'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSave}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl transition-all shadow-lg font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shortcuts Grid */}
      <main className="w-full px-4">
        {shortcuts.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 mb-4">
              <Sparkles className="w-10 h-10 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No shortcuts yet</h3>
            <p className="text-gray-400 mb-6">Add your first shortcut to get started</p>
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl transition-all shadow-lg font-semibold"
            >
              <Plus className="w-5 h-5" />
              Add Shortcut
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 2xl:grid-cols-14 gap-4">
            {shortcuts.map((shortcut) => (
              <div
                key={shortcut.id}
                draggable
                onDragStart={(e) => handleDragStart(e, shortcut.id)}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => handleDragOver(e, shortcut.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, shortcut.id)}
                className={`transition-all ${
                  dragOverId === shortcut.id ? 'scale-95 opacity-50' : ''
                } ${
                  draggedId === shortcut.id ? 'opacity-50' : ''
                }`}
              >
                <ShortcutCard
                  shortcut={shortcut}
                  onEdit={() => handleEdit(shortcut)}
                  onDelete={() => handleDelete(shortcut.id)}
                  isDragging={draggedId === shortcut.id}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full mx-auto mt-12 text-center px-4">
        <p className="text-gray-500 text-sm">
          Built with <span className="text-red-400">❤️</span> by shubham • {shortcuts.length} shortcuts • Drag to reorder
        </p>
      </footer>
    </div>
  );
}