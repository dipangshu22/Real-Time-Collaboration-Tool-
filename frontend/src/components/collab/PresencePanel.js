import { Copy, UsersRound, Wifi, WifiOff } from "lucide-react";
import { Button } from "../ui/button";

export default function PresencePanel({
  participants,
  connectionState,
  roomId,
  onCopyLink,
}) {
  const isConnected = connectionState === "connected";

  return (
    <aside className="neo-card flex h-full min-h-[320px] flex-col gap-4 border-2 border-black bg-white p-5" data-testid="presence-panel">
      <div className="flex items-center justify-between">
        <h2 className="font-archivo text-xl font-black" data-testid="presence-panel-title">
          Presence
        </h2>
        <div
          className={`inline-flex items-center gap-1 border-2 border-black px-2 py-1 text-xs font-bold uppercase ${isConnected ? "bg-[#A7F3D0]" : "bg-[#FFB3B3]"}`}
          data-testid="connection-state-badge"
        >
          {isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          {connectionState}
        </div>
      </div>

      <div className="neo-card-sm bg-[#FDFBF7]" data-testid="room-id-display">
        <p className="text-xs uppercase tracking-[0.18em]">Room ID</p>
        <p className="mt-2 break-all font-mono text-sm font-bold">{roomId}</p>
      </div>

      <Button
        className="neo-button h-11 w-full bg-black text-white"
        onClick={onCopyLink}
        data-testid="copy-room-link-button"
      >
        <Copy className="h-4 w-4" /> Copy Invite Link
      </Button>

      <div className="flex items-center gap-2 border-b-2 border-black pb-2" data-testid="participants-header">
        <UsersRound className="h-4 w-4" />
        <p className="text-sm font-bold uppercase tracking-[0.16em]">Online Users ({participants.length})</p>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1" data-testid="participants-list">
        {participants.map((participant) => (
          <article key={participant.user_id} className="neo-card-sm bg-[#fffdf8]" data-testid={`participant-item-${participant.user_id}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 border border-black"
                  style={{ backgroundColor: participant.color }}
                  data-testid={`participant-color-${participant.user_id}`}
                />
                <p className="text-sm font-bold" data-testid={`participant-name-${participant.user_id}`}>
                  {participant.name}
                </p>
              </div>
              <span className="text-xs uppercase tracking-[0.15em]" data-testid={`participant-editing-${participant.user_id}`}>
                {participant.editing || "idle"}
              </span>
            </div>
            <p className="mt-2 text-xs" data-testid={`participant-typing-${participant.user_id}`}>
              {participant.typing ? "Typing right now" : "Not typing"}
            </p>
          </article>
        ))}
      </div>
    </aside>
  );
}
