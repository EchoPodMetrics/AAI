import { VideoCallInterface } from "@/components/VideoCallInterface";
import Header from "@/components/Header";
import { SEOHead } from "@/components/SEOHead";

export default function VideoCallPage() {
  return (
    <>
      <SEOHead 
        title="Voice & Video Calls - AmorifyAI"
        description="Connect with your matches through high-quality voice and video calls. Secure, encrypted calling with HD video quality for meaningful conversations."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <VideoCallInterface />
        </main>
      </div>
    </>
  );
}