import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'notely_notes';

const readNotes = () =>
  new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      const saved = result[STORAGE_KEY] || [];
      // Migrate old notes without title field
      const migrated = saved.map((note) => ({
        ...note,
        title: note.title || (note.text ? note.text.split('\n')[0].slice(0, 50) : 'Untitled'),
      }));
      resolve(migrated);
    });
  });

const writeNotes = (notes) =>
  new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: notes }, resolve);
  });

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [savedAnimation, setSavedAnimation] = useState(false);
  const [activeView, setActiveView] = useState('new'); // 'new' | 'past'
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    refreshNotes();
  }, []);

  useEffect(() => {
    if (notes.length === 0) {
      setSelectedId(null);
      return;
    }

    const stillExists = notes.some((note) => note.id === selectedId);
    if (!stillExists) {
      setSelectedId(notes[0].id);
    }
  }, [notes, selectedId]);

  const refreshNotes = async () => {
    setLoading(true);
    const saved = await readNotes();
    setNotes(saved);
    setLoading(false);
  };

  const saveNote = async () => {
    const noteText = draft.trim();
    const noteTitle = title.trim() || 'Untitled';
    
    if (!noteText && !noteTitle) return;

    const newNote = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      title: noteTitle,
      text: noteText,
      createdAt: Date.now(),
    };

    const next = [newNote, ...notes];
    await writeNotes(next);
    setNotes(next);
    setTitle('');
    setDraft('');
    
    // Show saved animation
    setSavedAnimation(true);
    setTimeout(() => setSavedAnimation(false), 2000);
  };

  const deleteNote = async (id) => {
    const next = notes.filter((note) => note.id !== id);
    await writeNotes(next);
    setNotes(next);
  };

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedId),
    [notes, selectedId],
  );

  return (
    <div className="popup">
      <header className="header">
        <div>
          <p className="eyebrow">Popup-only notes</p>
          <h1>Notely</h1>
          <p className="subhead">Saved with chrome.storage to survive restarts.</p>
        </div>
      </header>

      <div className="view-toggle">
        <button
          className={`seg-btn ${activeView === 'new' ? 'active' : ''}`}
          onClick={() => setActiveView('new')}
        >
          New Note
        </button>
        <button
          className={`seg-btn ${activeView === 'past' ? 'active' : ''}`}
          onClick={() => setActiveView('past')}
        >
          Past Notes
          <span className="pill">{notes.length}</span>
        </button>
      </div>

      {activeView === 'new' && (
        <section className="card">
          <div className="card-title">New Note</div>
          <div className="new-note-form">
            <input
              type="text"
              className="input title-input"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className="input text-input"
              rows={4}
              placeholder="Write your note here..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="save-button-container">
              <button
                className="button primary"
                onClick={saveNote}
                disabled={!draft.trim() && !title.trim()}
              >
                Save
              </button>
              {savedAnimation && <span className="saved-animation">Saved!</span>}
            </div>
          </div>
        </section>
      )}

      {activeView === 'past' && (
        <section className="card">
          <div className="card-title">Past Notes</div>
          {loading ? (
            <div className="muted">Loading…</div>
          ) : notes.length === 0 ? (
            <div className="muted">No notes yet. Add your first note.</div>
          ) : (
            <div className="past-layout">
              <div className="past-notes-list">
                {notes.map((note) => (
                  <button
                    key={note.id}
                    className={`past-note-item ${note.id === selectedId ? 'active' : ''}`}
                    onClick={() => setSelectedId(note.id)}
                  >
                    <span className="past-note-title">{note.title || 'Untitled'}</span>
                  </button>
                ))}
              </div>

              {selectedNote && (
                <div className="past-note-detail">
                  <div className="note-detail-header">
                    <div className="note-preview">{selectedNote.title || 'Untitled'}</div>
                    <button
                      className="button ghost"
                      onClick={() => deleteNote(selectedNote.id)}
                    >
                      Delete
                    </button>
                  </div>
                  <div className="note-meta">
                    {new Date(selectedNote.createdAt).toLocaleString()}
                  </div>
                  <div className="note-body">
                    {selectedNote.text || 'No content'}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

