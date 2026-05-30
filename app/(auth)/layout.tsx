import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="gradient-bg flex h-9 w-9 items-center justify-center rounded-lg">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <span className="text-xl font-bold">StudentOS AI</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
