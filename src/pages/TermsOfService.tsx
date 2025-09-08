import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TermsOfService = () => {
  useEffect(() => {
    document.title = "Terms of Service - AmorifyAI";
    
    // Add meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", "AmorifyAI Terms of Service - User agreement and terms for using our AI-powered dating platform.");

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
            <CardTitle className="text-3xl text-center">Terms of Service</CardTitle>
            <p className="text-center text-muted-foreground">Last updated: December 30, 2024</p>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            
            <h2>1. Agreement to Terms</h2>
            <p>By accessing and using AmorifyAI, you agree to be bound by these Terms of Service and all applicable laws and regulations.</p>

            <h2>2. Eligibility</h2>
            <p>You must be at least 18 years old to use AmorifyAI. By using our service, you represent that you meet this age requirement and have the legal capacity to enter into this agreement.</p>

            <h2>3. Account Responsibilities</h2>
            <ul>
              <li>Provide accurate, current, and complete information</li>
              <li>Maintain the security of your password</li>
              <li>Use only one account</li>
              <li>Verify your identity when requested</li>
              <li>Respect other users and our community guidelines</li>
            </ul>

            <h2>4. Prohibited Activities</h2>
            <p>You may not:</p>
            <ul>
              <li>Harass, abuse, or harm other users</li>
              <li>Share inappropriate, false, or misleading content</li>
              <li>Use the platform for commercial purposes without permission</li>
              <li>Attempt to circumvent our security measures</li>
              <li>Create fake profiles or impersonate others</li>
              <li>Share personal contact information of other users</li>
            </ul>

            <h2>5. AI Matching and Services</h2>
            <p>Our AI-powered matching system analyzes personality data to suggest compatible matches. While we strive for accuracy, we cannot guarantee specific outcomes or relationships.</p>

            <h2>6. Payment and Subscriptions</h2>
            <ul>
              <li>Premium features require payment</li>
              <li>Subscriptions auto-renew unless cancelled</li>
              <li>Refunds are provided according to our refund policy</li>
              <li>Prices may change with 30 days notice</li>
            </ul>

            <h2>7. Content and Intellectual Property</h2>
            <p>You retain ownership of content you post. By posting content, you grant us a license to use, modify, and display it as necessary to provide our services.</p>

            <h2>8. Privacy and Data Protection</h2>
            <p>Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your information.</p>

            <h2>9. Safety and Reporting</h2>
            <p>We provide tools to report inappropriate behavior. We investigate reports and may take action including warning, suspending, or terminating accounts.</p>

            <h2>10. Disclaimers</h2>
            <p>AmorifyAI is provided "as is" without warranties. We are not responsible for the actions of other users or the outcome of relationships formed through our platform.</p>

            <h2>11. Limitation of Liability</h2>
            <p>Our liability is limited to the maximum extent permitted by law. We are not liable for indirect, incidental, or consequential damages.</p>

            <h2>12. Termination</h2>
            <p>We may terminate or suspend your account for violations of these terms. You may delete your account at any time.</p>

            <h2>13. Changes to Terms</h2>
            <p>We may update these terms periodically. We will notify users of significant changes.</p>

            <h2>14. Contact Information</h2>
            <p>For questions about these Terms of Service, contact us at:</p>
            <p>Email: legal@amorifyai.com<br />
            Address: [Your Business Address]</p>

          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TermsOfService;