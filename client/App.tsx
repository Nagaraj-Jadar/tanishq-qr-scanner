import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { VideoProvider } from "./contexts/VideoContext";
import { cleanInvalidStoredGreetingIds } from "./lib/validation";
import Index from "./pages/Index";
import Recording from "./pages/Recording";
import VideoMessage from "./pages/VideoMessage";
import UserForm from "./pages/UserForm";
import NotFound from "./pages/NotFound";
import Scanner from "./pages/Scanner";

const queryClient = new QueryClient();

// Clean invalid greeting IDs from storage on app load
cleanInvalidStoredGreetingIds();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <VideoProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename="/qr">
          <Routes>
            <Route path="/" element={<Scanner />} />
            <Route path="/create-video" element={<Index />} />
            <Route path="/recording" element={<Recording />} />
            <Route path="/video-message" element={<VideoMessage />} />
            <Route path="/form" element={<UserForm />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </VideoProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
