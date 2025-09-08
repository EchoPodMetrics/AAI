import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PrivacyPolicy = () => {
  useEffect(() => {
    document.title = "Privacy Policy - AmorifyAI";
    
    // Add meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", "AmorifyAI Privacy Policy - Learn how we protect your personal data and privacy in our AI-powered dating platform.");

    // Add canonical URL
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", window.location.href);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl text-center">Privacy Policy</CardTitle>
            <p className="text-center text-muted-foreground">Last updated: December 30, 2024</p>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            
            <h2>1. Information We Collect</h2>
            <p>We collect information you provide directly to us, such as when you create an account, complete your profile, use our AI matching services, or communicate with other users.</p>
            
            <h3>Personal Information:</h3>
            <ul>
              <li>Email address and authentication data</li>
              <li>Profile information (name, age, location, photos)</li>
              <li>Personality assessment responses</li>
              <li>Dating preferences and relationship goals</li>
              <li>Messages and interactions with other users</li>
              <li>Verification documents (when applicable)</li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Provide and improve our AI matching services</li>
              <li>Analyze personality compatibility</li>
              <li>Enable communication between matched users</li>
              <li>Ensure platform safety and security</li>
              <li>Process payments for premium features</li>
              <li>Send important service notifications</li>
            </ul>

            <h2>3. Information Sharing</h2>
            <p>We do not sell, trade, or rent your personal information to third parties. We may share your information only in these limited circumstances:</p>
            <ul>
              <li>With matched users (profile information only)</li>
              <li>With service providers who assist our operations</li>
              <li>When required by law or to protect rights and safety</li>
              <li>In connection with a business transfer</li>
            </ul>

            <h2>4. Data Security</h2>
            <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. This includes encryption, secure data storage, and regular security assessments.</p>

            <h2>5. Your Rights and Choices</h2>
            <p>You have the right to:</p>
            <ul>
              <li>Access and update your personal information</li>
              <li>Delete your account and associated data</li>
              <li>Control who can see your profile</li>
              <li>Opt out of non-essential communications</li>
              <li>Request a copy of your data</li>
            </ul>

            <h2>6. Data Retention</h2>
            <p>We retain your personal information only as long as necessary to provide our services or as required by law. When you delete your account, we will delete your personal information within 30 days.</p>

            <h2>7. International Transfers</h2>
            <p>Your information may be processed in countries other than your own. We ensure appropriate safeguards are in place for such transfers.</p>

            <h2>8. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at:</p>
            <p>Email: privacy@amorifyai.com<br />
            Address: [Your Business Address]</p>

          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PrivacyPolicy;