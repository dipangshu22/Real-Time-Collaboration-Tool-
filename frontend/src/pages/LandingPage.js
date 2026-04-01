import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowRight, Share2, Layers2, PencilRuler } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { createRoom } from "../lib/collabApi";

const heroImage =
  "https://images.unsplash.com/photo-1688141585146-1fb4a1358c87?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODF8MHwxfHNlYXJjaHwyfHxjcmVhdGl2ZSUyMGFic3RyYWN0JTIwc2hhcGVzfGVufDB8fHx8MTc3NTAzNjE3MHww&ixlib=rb-4.1.0&q=85";

export default function LandingPage() {
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState("");
  const [displayName, setDisplayName] = useState(localStorage.getItem("collab-display-name") || "");
  const [isLoading, setIsLoading] = useState(false);

  const resolvedName = useMemo(() => displayName.trim() || "Guest", [displayName]);

  const goToRoom = (id) => {
    localStorage.setItem("collab-display-name", resolvedName);
    navigate(`/room/${id}?name=${encodeURIComponent(resolvedName)}`);
  };

  const handleCreateRoom = async () => {
    try {
      setIsLoading(true);
      const response = await createRoom();
      goToRoom(response.room_id);
      toast.success("Room created. Share the link and start collaborating.");
    } catch (error) {
      toast.error("Could not create a room right now.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = () => {
    const cleanedRoomId = roomId.trim();
    if (!cleanedRoomId) {
      toast.error("Enter a room ID first.");
      return;
    }
    goToRoom(cleanedRoomId);
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[linear-gradient(145deg,#fdfbf7_0%,#f4f0ea_60%,#fff2d9_100%)] px-6 py-10 md:px-12 md:py-16" data-testid="landing-page">
      <section className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="neo-card reveal-up border-2 border-black bg-[#FDFBF7]" data-testid="landing-hero-card">
          <CardHeader className="space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#333333]" data-testid="landing-tagline">
              Real-Time Collaboration Workspace
            </p>
            <h1 className="font-archivo text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl" data-testid="landing-heading">
              Build Together on Notes + Canvas.
            </h1>
            <p className="max-w-xl text-sm md:text-base" data-testid="landing-subheading">
              A mini Figma + Notion style room with CRDT-style merge, optimistic updates,
              live cursors, and presence.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="aspect-[16/10] overflow-hidden border-2 border-black" data-testid="landing-hero-image-wrapper">
              <img
                src={heroImage}
                alt="Abstract collaborative design"
                className="h-full w-full object-cover object-center"
                data-testid="landing-hero-image"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <article className="neo-card-sm" data-testid="feature-live-cursors">
                <Layers2 className="mb-3 h-5 w-5" />
                <p className="text-sm font-bold uppercase tracking-[0.16em]">Live Presence</p>
              </article>
              <article className="neo-card-sm" data-testid="feature-crdt-merge">
                <PencilRuler className="mb-3 h-5 w-5" />
                <p className="text-sm font-bold uppercase tracking-[0.16em]">CRDT Merge</p>
              </article>
              <article className="neo-card-sm" data-testid="feature-room-sharing">
                <Share2 className="mb-3 h-5 w-5" />
                <p className="text-sm font-bold uppercase tracking-[0.16em]">Share by Link</p>
              </article>
            </div>
          </CardContent>
        </Card>

        <Card className="neo-card reveal-up border-2 border-black bg-white delay-120" data-testid="room-entry-card">
          <CardHeader>
            <CardTitle className="font-archivo text-2xl font-black" data-testid="room-entry-title">
              Start Collaborating
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="font-mono text-xs uppercase tracking-[0.2em]" htmlFor="display-name" data-testid="display-name-label">
                Your name
              </label>
              <Input
                id="display-name"
                value={displayName}
                placeholder="Guest"
                onChange={(event) => setDisplayName(event.target.value)}
                className="neo-input h-11"
                data-testid="display-name-input"
              />
            </div>

            <Button
              onClick={handleCreateRoom}
              disabled={isLoading}
              className="neo-button h-12 w-full"
              data-testid="create-room-button"
            >
              <Plus className="h-4 w-4" /> {isLoading ? "Creating..." : "Create New Room"}
            </Button>

            <div className="my-3 border-t-2 border-dashed border-black pt-4" data-testid="join-divider">
              <p className="text-sm font-bold uppercase tracking-[0.2em]" data-testid="join-divider-text">
                or join an existing room
              </p>
            </div>

            <Input
              value={roomId}
              onChange={(event) => setRoomId(event.target.value)}
              placeholder="Paste room ID"
              className="neo-input h-11"
              data-testid="room-id-input"
            />
            <Button
              onClick={handleJoinRoom}
              className="neo-button h-12 w-full bg-[#FF9B71] text-black hover:bg-[#FFD166]"
              data-testid="join-room-button"
            >
              Join Room <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
