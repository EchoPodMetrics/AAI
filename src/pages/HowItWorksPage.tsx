import Header from "@/components/Header";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

const HowItWorksPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Revolutionary Banner */}
      <section className="pt-20 pb-4">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 p-6 md:p-8 rounded-2xl border border-primary/30 mb-8">
            <h2 className="text-2xl md:text-4xl font-bold text-center mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              AmorifyAI Has Cracked The Code So You Don't Have To
            </h2>
            <p className="text-lg md:text-xl text-center font-semibold">
              Love & Connection Is About To Change Globally - All You Have To Do Is Take Part And Get Others To Take Part Too
            </p>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="pb-8 bg-gradient-to-b from-primary/10 to-background">
        <div className="container mx-auto px-4 text-center">
          <Heart className="h-16 w-16 text-primary mx-auto mb-6" />
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-love-red to-love-dark bg-clip-text text-transparent">
            Why AmorifyAI is Different
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Unlike dating apps obsessed with looks, AmorifyAI focuses on deeper connections. 
            We help you communicate authentically and build meaningful relationships through good times and bad.
          </p>
        </div>
      </section>

      {/* Your existing HowItWorks component */}
      <HowItWorks />

      {/* Additional Philosophy Section */}
      <section className="py-16 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-8">Our Philosophy: Connection Beyond Appearance</h2>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-card p-6 rounded-lg border">
                <h3 className="text-xl font-semibold mb-4 text-destructive">Traditional Dating Apps</h3>
                <ul className="space-y-2 text-muted-foreground text-left">
                  <li>• Focus on physical appearance first</li>
                  <li>• Superficial swiping mechanisms</li>
                  <li>• No guidance on communication</li>
                  <li>• High ghosting and rejection rates</li>
                  <li>• Encourages endless scrolling</li>
                  <li>• Judgments based on split-second decisions</li>
                </ul>
              </div>
              
              <div className="bg-primary/5 p-6 rounded-lg border border-primary/20">
                <h3 className="text-xl font-semibold mb-4 text-primary">AmorifyAI Approach</h3>
                <ul className="space-y-2 text-foreground text-left">
                  <li>• Personality and compatibility first</li>
                  <li>• AI-powered relationship coaching</li>
                  <li>• Communication skill development</li>
                  <li>• Meaningful conversation guidance</li>
                  <li>• Focus on quality over quantity</li>
                  <li>• Support through good times and bad</li>
                </ul>
              </div>
            </div>

            <div className="bg-gradient-to-r from-accent/20 to-primary/20 p-8 rounded-2xl">
              <h3 className="text-2xl font-bold mb-4">The Result: Deeper, Lasting Connections</h3>
              <p className="text-lg leading-relaxed">
                Modern dating has become a superficial game of swipes and split-second judgments. 
                At AmorifyAI, we believe true connection happens when people understand each other's personalities, 
                communication styles, and emotional needs. Our AI helps you discover compatibility beyond the surface 
                and teaches you how to nurture relationships that last through life's ups and downs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Deep AI Concierge Capabilities */}
      <section className="py-16 bg-gradient-to-b from-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Your AI Concierge: Beyond Surface-Level Matching</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Our AI doesn't just match you - it becomes your personal relationship intelligence system, 
                learning your deepest needs and helping you navigate every aspect of human connection.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 mb-16">
              <div className="space-y-6">
                <div className="bg-card p-6 rounded-xl border">
                  <h3 className="text-xl font-semibold mb-4 text-primary">Deep Understanding & Conflict Resolution</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Your AI concierge dives deep into your psychological patterns, communication style, and emotional needs. 
                    It learns how you react in different situations and why, giving you - and your match - a clear roadmap 
                    for meaningful engagement that builds genuine connection.
                  </p>
                </div>

                <div className="bg-card p-6 rounded-xl border">
                  <h3 className="text-xl font-semibold mb-4 text-primary">Concierge-to-Concierge Intelligence</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    When you connect with someone, your concierges communicate behind the scenes, sharing insights about 
                    preferences, communication styles, and needs. It's like giving your match a detailed manual on how 
                    to make you happy - and vice versa.
                  </p>
                </div>

                <div className="bg-card p-6 rounded-xl border">
                  <h3 className="text-xl font-semibold mb-4 text-primary">Eliminating Relationship Guesswork</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    No more getting socks when you wanted flowers, or being taken to a snow resort when you hate the cold. 
                    Your match can ask their concierge to check with yours for the perfect surprise, gift, or date idea. 
                    True surprises remain magical - mundane mistakes become extinct.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-card p-6 rounded-xl border">
                  <h3 className="text-xl font-semibold mb-4 text-primary">Learning & Growing Together</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    The longer you have your AI concierge, the better it knows you. It remembers every preference, 
                    every important date, every promise made. No more missed birthdays or forgotten commitments - 
                    your AI is on your team to help you succeed in every element of your relationships.
                  </p>
                </div>

                <div className="bg-card p-6 rounded-xl border">
                  <h3 className="text-xl font-semibold mb-4 text-primary">Navigating Human Mistakes</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Arguments and misunderstandings are human nature. When conflicts arise, your AI guides both of you 
                    through resolution, helping you learn to be vulnerable without being weak, communicate without losing face, 
                    and negotiate with the seemingly unnegotiable.
                  </p>
                </div>

                <div className="bg-card p-6 rounded-xl border">
                  <h3 className="text-xl font-semibold mb-4 text-primary">Protection & Boundary Setting</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Our AI is trained to recognize manipulation, abuse patterns, and toxic behaviors. It supports you 
                    in making difficult decisions about when to let go, helping you distinguish between healthy differences 
                    and harmful dynamics - all before you meet in person.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-8 rounded-2xl">
              <h3 className="text-2xl font-bold mb-4 text-center">The Ultimate Compatibility Test</h3>
              <p className="text-lg leading-relaxed text-center max-w-4xl mx-auto">
                If your match has all the insights about what makes you happy, fulfilled, and loved - and they're still 
                choosing not to act on that knowledge - you'll know they're not right for you. This clarity allows you 
                to end incompatible connections early, before emotional investment deepens, protecting your heart and time 
                for someone who truly wants to build something beautiful with you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Experience Real Connection?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands who've discovered that true love starts with understanding, not just attraction.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => navigate('/signup')}
              className="font-semibold"
            >
              Get Started Today
            </Button>
            <Button 
              variant="outline"
              size="lg"
              onClick={() => navigate('/')}
              className="font-semibold"
            >
              Choose Your Experience
            </Button>
          </div>
        </div>
      </section>

      <Footer />
      <ConciergeFloatingButton context="how-it-works" />
    </div>
  );
};

export default HowItWorksPage;