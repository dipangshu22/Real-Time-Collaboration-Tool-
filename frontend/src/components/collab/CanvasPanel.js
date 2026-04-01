import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Move, Trash2 } from "lucide-react";

const defaultShapeText = {
  sticky: "Idea",
  task: "Task",
  frame: "Frame",
};

export default function CanvasPanel({
  activeTool,
  presence,
  selfUserId,
  selectedShapeId,
  setSelectedShapeId,
  shapes,
  onCanvasClick,
  onCursorMove,
  onShapeMove,
  onDeleteShape,
}) {
  const [dragging, setDragging] = useState(null);

  const otherUsers = useMemo(
    () => presence.filter((participant) => participant.user_id !== selfUserId),
    [presence, selfUserId],
  );

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    onCursorMove(x, y);

    if (dragging) {
      onShapeMove(dragging.shapeId, x - dragging.offsetX, y - dragging.offsetY);
    }
  };

  const handleMouseUp = () => setDragging(null);

  return (
    <section className="neo-card relative flex min-h-[520px] flex-col border-2 border-black bg-[#F4F0EA] p-4" data-testid="canvas-panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-archivo text-xl font-black" data-testid="canvas-title">
          Live Canvas
        </h2>
        <p className="text-xs uppercase tracking-[0.18em]" data-testid="active-tool-label">
          Tool: {activeTool}
        </p>
      </div>

      <div
        className="relative flex-1 overflow-hidden border-2 border-black bg-[#FDFBF7]"
        style={{
          backgroundImage: "radial-gradient(#000000 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          opacity: 1,
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={(event) => {
          if (event.target !== event.currentTarget || activeTool === "cursor") return;
          const rect = event.currentTarget.getBoundingClientRect();
          onCanvasClick(event.clientX - rect.left, event.clientY - rect.top);
        }}
        data-testid="canvas-board"
      >
        {shapes.map((shape) => (
          <article
            key={shape.id}
            className={`absolute border-2 border-black p-2 transition-transform duration-150 ${selectedShapeId === shape.id ? "z-20 scale-[1.01] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" : "z-10 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"}`}
            style={{
              left: `${shape.x}px`,
              top: `${shape.y}px`,
              width: `${shape.width}px`,
              height: `${shape.height}px`,
              backgroundColor: shape.color,
            }}
            onMouseDown={(event) => {
              event.stopPropagation();
              setSelectedShapeId(shape.id);
              const box = event.currentTarget.getBoundingClientRect();
              const parent = event.currentTarget.parentElement.getBoundingClientRect();
              setDragging({
                shapeId: shape.id,
                offsetX: event.clientX - box.left,
                offsetY: event.clientY - box.top,
                parentX: parent.left,
                parentY: parent.top,
              });
            }}
            data-testid={`canvas-shape-${shape.id}`}
          >
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.12em]" data-testid={`canvas-shape-header-${shape.id}`}>
              <span>{defaultShapeText[shape.shape_type] || "Block"}</span>
              <Move className="h-3 w-3" />
            </div>
            <p className="line-clamp-2 text-sm font-bold" data-testid={`canvas-shape-text-${shape.id}`}>
              {shape.text || "Double click note panel for details"}
            </p>
            {selectedShapeId === shape.id && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDeleteShape(shape.id);
                }}
                className="absolute -right-2 -top-2 border-2 border-black bg-[#FFB3B3] p-1"
                data-testid={`canvas-shape-delete-${shape.id}`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </article>
        ))}

        {otherUsers.map((participant) => (
          <motion.div
            key={participant.user_id}
            className="pointer-events-none absolute left-0 top-0 z-30"
            animate={{
              x: participant.cursor?.x || 40,
              y: participant.cursor?.y || 40,
            }}
            transition={{
              type: "spring",
              stiffness: 360,
              damping: 30,
            }}
            data-testid={`remote-cursor-${participant.user_id}`}
          >
            <div className="h-3 w-3 border-2 border-black" style={{ backgroundColor: participant.color }} />
            <p
              className="mt-1 inline-block border border-black px-2 py-1 text-[10px] font-bold uppercase"
              style={{ backgroundColor: participant.color }}
              data-testid={`remote-cursor-label-${participant.user_id}`}
            >
              {participant.name}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
