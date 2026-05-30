import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { signOut } from "@/lib/auth";
import { LogOut, Sparkles, Server, ShieldOff } from "lucide-react";

export function Topbar({ userName, aiProvider }: { userName: string; aiProvider: string }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-8">
      <div className="md:hidden">
        <div className="gradient-bg flex h-8 w-8 items-center justify-center rounded-lg">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <AiProviderBadge provider={aiProvider} />
        <ThemeToggle />
        <span className="hidden text-sm text-muted-foreground sm:inline">{userName}</span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </header>
  );
}

export function AiProviderBadge({ provider }: { provider: string }) {
  if (provider === "OPENAI") {
    return (
      <Badge variant="success" className="gap-1">
        <Sparkles className="h-3 w-3" /> AI: OpenAI
      </Badge>
    );
  }
  if (provider === "OLLAMA") {
    return (
      <Badge variant="violet" className="gap-1">
        <Server className="h-3 w-3" /> AI: Ollama Local
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <ShieldOff className="h-3 w-3" /> AI: Disabled
    </Badge>
  );
}
