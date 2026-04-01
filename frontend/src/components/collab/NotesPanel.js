import { Plus, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";

export default function NotesPanel({ notes, onAddNote, onUpdateNote, onDeleteNote, onTyping }) {
  return (
    <section className="neo-card flex h-full min-h-[460px] flex-col border-2 border-black bg-white p-5" data-testid="notes-panel">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-archivo text-xl font-black" data-testid="notes-panel-title">
          Shared Notes
        </h2>
        <Button className="neo-button h-10 px-3" onClick={onAddNote} data-testid="add-note-button">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      <div className="space-y-4 overflow-y-auto pr-1" data-testid="notes-list">
        {notes.length === 0 && (
          <div className="neo-card-sm bg-[#F4F0EA] text-sm" data-testid="notes-empty-state">
            No notes yet. Add your first collaborative note.
          </div>
        )}

        {notes.map((note) => (
          <article key={note.id} className="neo-card-sm bg-[#fffdf8]" data-testid={`note-card-${note.id}`}>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.15em]" data-testid={`note-label-${note.id}`}>
                Block {Math.round(note.position + 1)}
              </p>
              <button
                type="button"
                className="rounded-none border-2 border-black bg-[#FFB3B3] p-1 transition-transform duration-150 hover:-translate-y-[1px]"
                onClick={() => onDeleteNote(note.id)}
                data-testid={`note-delete-button-${note.id}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <Textarea
              value={note.content}
              onChange={(event) => onUpdateNote(note.id, event.target.value, note.position)}
              onFocus={() => onTyping(true)}
              onBlur={() => onTyping(false)}
              className="neo-input min-h-[94px] resize-y"
              data-testid={`note-textarea-${note.id}`}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
