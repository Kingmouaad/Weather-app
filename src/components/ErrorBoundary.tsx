import { useRouteError, useNavigate } from "react-router";
import { AlertTriangle, Home } from "lucide-react";

export default function ErrorBoundary() {
  const error = useRouteError() as any;
  const navigate = useNavigate();

  let errorMessage = "An unexpected error occurred.";
  if (error instanceof Response) {
    errorMessage = (error as any).data || error.statusText;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  }

  return (
    <div className="flex flex-col items-center justify-center size-full gap-6 p-6 text-center bg-[#0a0a0a] rounded-2xl border-2 border-[#161616]">
      <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center">
        <AlertTriangle size={48} className="text-red-500" />
      </div>
      
      <div className="flex flex-col gap-2 max-w-md">
        <h1 className="text-3xl font-bold text-white tracking-tight">Oops! Something went wrong.</h1>
        <p className="text-[#888888] leading-relaxed">
          {errorMessage}
        </p>
      </div>

      <button 
        onClick={() => navigate("/")} 
        className="mt-4 px-6 py-3 flex items-center gap-2 bg-[#1a1a1a] border border-[#333] hover:border-[#555] text-white font-medium rounded-xl transition-all active:scale-95"
      >
        <Home size={18} />
        Go back to Home
      </button>
    </div>
  );
}
