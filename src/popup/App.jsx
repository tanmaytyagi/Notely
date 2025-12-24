import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'notely_notes';

const readNotes = () =>
  new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      resolve(result[STORAGE_KEY] || []);
    });
  });

const writeNotes = (notes) =>
  new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: notes }, resolve);
  });

const previewText = (text) => {
  const firstLine = text.split('\n')[0] || '';
  if (firstLine.length > 60) return `${firstLine.slice(0, 60)}…`;
  return firstLine || 'Untitled note';
};

export default function App() {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshNotes();
  }, []);

  const refreshNotes = async () => {
    setLoading(true);
    const saved = await readNotes();
    setNotes(saved);
    setSelectedId(saved[0]?.id || null);
    setLoading(false);
  };

  const saveNote = async () => {
    const text = draft.trim();
    if (!text) return;

    const newNote = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      text,
      createdAt: Date.now(),
    };

    const next = [newNote, ...notes];
    await writeNotes(next);
    setNotes(next);
    setSelectedId(newNote.id);
    setDraft('');
  };

  const deleteNote = async (id) => {
    const next = notes.filter((note) => note.id !== id);
    await writeNotes(next);
    setNotes(next);
    setSelectedId(next[0]?.id || null);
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

      <section className="card">
        <div className="card-title">Add a note</div>
        <textarea
          className="input"
          rows={4}
          placeholder="Write anything you want to keep..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="button primary" onClick={saveNote} disabled={!draft.trim()}>
          Save note
        </button>
      </section>

      <section className="card">
        <div className="card-title">
          Saved notes
          <span className="pill">{notes.length}</span>
        </div>

        {loading ? (
          <div className="muted">Loading…</div>
        ) : notes.length === 0 ? (
          <div className="muted">Nothing here yet. Add your first note above.</div>
        ) : (
          <div className="notes">
            <div className="note-list">
              {notes.map((note) => (
                <button
                  key={note.id}
                  className={`note-item ${note.id === selectedId ? 'active' : ''}`}
                  onClick={() => setSelectedId(note.id)}
                >
                  <div className="note-preview">{previewText(note.text)}</div>
                  <div className="note-meta">
                    {new Date(note.createdAt).toLocaleString()}
                  </div>
                </button>
              ))}
            </div>

            {selectedNote && (
              <div className="note-detail">
                <div className="note-detail-header">
                  <div>
                    <div className="note-preview">{previewText(selectedNote.text)}</div>
                    <div className="note-meta">
                      {new Date(selectedNote.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    className="button ghost"
                    onClick={() => deleteNote(selectedNote.id)}
                  >
                    Delete
                  </button>
                </div>
                <div className="note-body">{selectedNote.text}</div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

