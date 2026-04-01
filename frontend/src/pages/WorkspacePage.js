import { useCallback, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, MousePointer2, SquareDashedMousePointer, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import CanvasPanel from "../components/collab/CanvasPanel";
import NotesPanel from "../components/collab/NotesPanel";
import PresencePanel from "../components/collab/PresencePanel";
import { useCollabSocket } from "../hooks/useCollabSocket";
import {
  listToMap,
  presenceListToMap,
  shouldApplyIncoming,
  visibleShapes,
  visibleSortedNotes,
} from "../lib/crdt";

const toolStyles = {
  cursor: "bg-black text-white",
  sticky: "bg-[#FFD166] text-black",
  task: "bg-[#A7F3D0] text-black",
  frame: "bg-[#BEE3F8] text-black",
};

const getShapeConfig = (tool) => {
  if (tool === "task") {
    return { color: "#A7F3D0", text: "Task", shape_type: "task" };
  }
  if (tool === "frame") {
    return { color: "#BEE3F8", text: "Frame", shape_type: "frame" };
  }
  return { color: "#FFD166", text: "Idea", shape_type: "sticky" };
};

export default function WorkspacePage() {
  const navigate = useNavigate();
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const userName = searchParams.get("name") || localStorage.getItem("collab-display-name") || "Guest";
  const [activeTool, setActiveTool] = useState("sticky");
  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [notesMap, setNotesMap] = useState({});
  const [shapesMap, setShapesMap] = useState({});
  const [presenceMap, setPresenceMap] = useState({});
  const lastCursorSentRef = useRef(0);

  const applyNote = useCallback((incomingNote) => {
    setNotesMap((previous) => {
      const current = previous[incomingNote.id];
      if (!shouldApplyIncoming(incomingNote, current)) return previous;
      return { ...previous, [incomingNote.id]: incomingNote };
    });
  }, []);

  const applyShape = useCallback((incomingShape) => {
    setShapesMap((previous) => {
      const current = previous[incomingShape.id];
      if (!shouldApplyIncoming(incomingShape, current)) return previous;
      return { ...previous, [incomingShape.id]: incomingShape };
    });
  }, []);

  const { connectionState, sendEvent, stableUserId } = useCollabSocket({
    roomId,
    userName,
    handlers: {
      onEvent: (event) => {
        if (event.type === "snapshot") {
          setNotesMap(listToMap(event.payload.notes));
          setShapesMap(listToMap(event.payload.shapes));
          setPresenceMap(presenceListToMap(event.payload.presence));
        }

        if (event.type === "note_upserted" || event.type === "note_deleted") {
          applyNote(event.payload.note);
        }

        if (event.type === "shape_upserted" || event.type === "shape_deleted") {
          applyShape(event.payload.shape);
        }

        if (event.type === "presence_state") {
          setPresenceMap(presenceListToMap(event.payload.presence));
        }

        if (event.type === "cursor_update") {
          setPresenceMap((previous) => {
            const participant = previous[event.payload.user_id];
            if (!participant) return previous;
            return {
              ...previous,
              [event.payload.user_id]: {
                ...participant,
                cursor: event.payload.cursor,
                editing: event.payload.editing,
              },
            };
          });
        }
      },
    },
  });

  const notes = useMemo(() => visibleSortedNotes(notesMap), [notesMap]);
  const shapes = useMemo(() => visibleShapes(shapesMap), [shapesMap]);
  const participants = useMemo(() => Object.values(presenceMap), [presenceMap]);

  const getMeta = () => ({ timestamp: Date.now(), actor: stableUserId });

  const createNote = () => {
    const nextPosition = notes.length ? Number(notes[notes.length - 1].position || 0) + 1 : 0;
    const note = {
      id: crypto.randomUUID(),
      content: "",
      position: nextPosition,
      deleted: false,
      meta: getMeta(),
    };

    applyNote(note);
    sendEvent("note_upsert", { note });
  };

  const updateNote = (noteId, content, position) => {
    const note = {
      id: noteId,
      content,
      position,
      deleted: false,
      meta: getMeta(),
    };

    applyNote(note);
    sendEvent("note_upsert", { note });
  };

  const deleteNote = (noteId) => {
    const note = notesMap[noteId];
    if (!note) return;
    const tombstone = { ...note, deleted: true, meta: getMeta() };
    applyNote(tombstone);
    sendEvent("note_delete", { id: noteId, meta: tombstone.meta });
  };

  const createShape = (x, y) => {
    const shapeConfig = getShapeConfig(activeTool);
    const shape = {
      id: crypto.randomUUID(),
      x,
      y,
      width: activeTool === "frame" ? 220 : 160,
      height: activeTool === "frame" ? 140 : 96,
      deleted: false,
      meta: getMeta(),
      ...shapeConfig,
    };

    applyShape(shape);
    setSelectedShapeId(shape.id);
    sendEvent("shape_upsert", { shape });
  };

  const moveShape = (shapeId, x, y) => {
    const shape = shapesMap[shapeId];
    if (!shape || shape.deleted) return;

    const updatedShape = {
      ...shape,
      x: Math.max(0, x),
      y: Math.max(0, y),
      meta: getMeta(),
    };

    applyShape(updatedShape);
    sendEvent("shape_upsert", { shape: updatedShape });
  };

  const deleteShape = (shapeId) => {
    const shape = shapesMap[shapeId];
    if (!shape) return;
    const tombstone = { ...shape, deleted: true, meta: getMeta() };
    applyShape(tombstone);
    sendEvent("shape_delete", { id: shapeId, meta: tombstone.meta });
    setSelectedShapeId(null);
  };

  const publishTypingState = (typing) => {
    sendEvent("typing_status", { typing, editing: "notes" });
  };

  const publishCursor = (x, y) => {
    const now = Date.now();
    if (now - lastCursorSentRef.current < 40) return;
    lastCursorSentRef.current = now;
    sendEvent("cursor_move", { x, y, editing: "canvas" });
  };

  const copyRoomLink = async () => {
    const link = `${window.location.origin}/room/${roomId}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Room link copied to clipboard.");
    } catch (error) {
      console.error("Clipboard write failed", error);
      toast.error("Clipboard access was blocked. Please copy the URL from the browser bar.");
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[linear-gradient(170deg,#fdfbf7_0%,#f7f2e8_55%,#fff4df_100%)] px-6 py-8 md:px-10 md:py-10" data-testid="workspace-page">
      <section className="mx-auto flex w-full max-w-[1500px] flex-col gap-6">
        <header className="neo-card reveal-up flex flex-wrap items-center justify-between gap-4 border-2 border-black bg-white px-5 py-4" data-testid="workspace-top-bar">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => navigate("/")}
              className="neo-button h-10 bg-black px-3 text-white"
              data-testid="back-to-home-button"
            >
              <ArrowLeft className="h-4 w-4" /> Home
            </Button>
            <div className="border-2 border-black bg-[#FFD166] px-3 py-2 text-sm font-bold uppercase tracking-[0.16em]" data-testid="workspace-room-badge">
              Room: {roomId}
            </div>
            <div className="border-2 border-black bg-[#A7F3D0] px-3 py-2 text-sm font-bold" data-testid="workspace-user-badge">
              {userName}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2" data-testid="canvas-tool-buttons">
            <button
              type="button"
              onClick={() => setActiveTool("cursor")}
              className={`neo-tool ${activeTool === "cursor" ? "ring-2 ring-black" : ""} ${toolStyles.cursor}`}
              data-testid="tool-cursor-button"
            >
              <MousePointer2 className="h-4 w-4" /> Cursor
            </button>
            <button
              type="button"
              onClick={() => setActiveTool("sticky")}
              className={`neo-tool ${activeTool === "sticky" ? "ring-2 ring-black" : ""} ${toolStyles.sticky}`}
              data-testid="tool-sticky-button"
            >
              <StickyNote className="h-4 w-4" /> Sticky
            </button>
            <button
              type="button"
              onClick={() => setActiveTool("task")}
              className={`neo-tool ${activeTool === "task" ? "ring-2 ring-black" : ""} ${toolStyles.task}`}
              data-testid="tool-task-button"
            >
              <SquareDashedMousePointer className="h-4 w-4" /> Task
            </button>
            <button
              type="button"
              onClick={() => setActiveTool("frame")}
              className={`neo-tool ${activeTool === "frame" ? "ring-2 ring-black" : ""} ${toolStyles.frame}`}
              data-testid="tool-frame-button"
            >
              <SquareDashedMousePointer className="h-4 w-4" /> Frame
            </button>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)_300px]" data-testid="workspace-main-grid">
          <NotesPanel
            notes={notes}
            onAddNote={createNote}
            onUpdateNote={updateNote}
            onDeleteNote={deleteNote}
            onTyping={publishTypingState}
          />

          <CanvasPanel
            activeTool={activeTool}
            presence={participants}
            selfUserId={stableUserId}
            selectedShapeId={selectedShapeId}
            setSelectedShapeId={setSelectedShapeId}
            shapes={shapes}
            onCanvasClick={createShape}
            onCursorMove={publishCursor}
            onShapeMove={moveShape}
            onDeleteShape={deleteShape}
          />

          <PresencePanel
            participants={participants}
            connectionState={connectionState}
            roomId={roomId}
            onCopyLink={copyRoomLink}
          />
        </section>
      </section>
    </main>
  );
}
