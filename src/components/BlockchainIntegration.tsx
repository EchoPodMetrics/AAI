import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Key, Lock, Users, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NFTProfile {
  id: string;
  name: string;
  image: string;
  attributes: {trait_type: string; value: string}[];
  verified: boolean;
}

export default function BlockchainIntegration() {
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  const [nftProfiles, setNftProfiles] = useState<NFTProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const connectWallet = async () => {
    setLoading(true);
    try {
      // Simulate wallet connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      setConnectedWallet("0x742d35Cc6570123456789");
      
      // Simulate NFT discovery
      setNftProfiles([
        {
          id: "1",
          name: "Verified Dating Profile #1",
          image: "/placeholder-nft.jpg",
          attributes: [
            { trait_type: "Verification Level", value: "Gold" },
            { trait_type: "Privacy Score", value: "95" },
            { trait_type: "Trust Rating", value: "Excellent" }
          ],
          verified: true
        }
      ]);

      toast({
        title: "Wallet Connected",
        description: "Your blockchain identity is now linked to your dating profile.",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Unable to connect to Web3 wallet.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createNFTProfile = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const newNFT: NFTProfile = {
        id: "2",
        name: "Verified Dating Profile #2",
        image: "/placeholder-nft.jpg",
        attributes: [
          { trait_type: "Verification Level", value: "Platinum" },
          { trait_type: "Privacy Score", value: "98" },
          { trait_type: "Trust Rating", value: "Exceptional" }
        ],
        verified: true
      };
      
      setNftProfiles([...nftProfiles, newNFT]);
      
      toast({
        title: "NFT Profile Created",
        description: "Your verified dating profile NFT has been minted successfully.",
      });
    } catch (error) {
      toast({
        title: "Minting Failed",
        description: "Unable to create NFT profile.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">
          Blockchain Dating
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Revolution</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Secure, verified, and decentralized dating profiles powered by blockchain technology and NFTs.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Wallet Connection
            </CardTitle>
            <CardDescription>
              Connect your Web3 wallet to enable blockchain features
            </CardDescription>
          </CardHeader>
          <CardContent>
            {connectedWallet ? (
              <div className="space-y-3">
                <Badge variant="secondary" className="w-full justify-center">
                  Connected: {connectedWallet.slice(0, 10)}...
                </Badge>
                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription>
                    Your identity is now verified and secured on the blockchain.
                  </AlertDescription>
                </Alert>
              </div>
            ) : (
              <Button 
                onClick={connectWallet} 
                disabled={loading}
                className="w-full"
              >
                {loading ? "Connecting..." : "Connect Wallet"}
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              NFT Profile Creation
            </CardTitle>
            <CardDescription>
              Mint your verified dating profile as an NFT
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                • Immutable verification
                • Portable across platforms
                • Enhanced trust signals
              </div>
              <Button 
                onClick={createNFTProfile}
                disabled={loading || !connectedWallet}
                className="w-full"
              >
                {loading ? "Minting..." : "Create NFT Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Privacy & Security
            </CardTitle>
            <CardDescription>
              Decentralized data storage and privacy controls
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Data Encryption:</span>
                <Badge variant="secondary">AES-256</Badge>
              </div>
              <div className="flex justify-between">
                <span>Storage:</span>
                <Badge variant="secondary">IPFS</Badge>
              </div>
              <div className="flex justify-between">
                <span>Consensus:</span>
                <Badge variant="secondary">Proof of Stake</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {nftProfiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Your NFT Profiles
            </CardTitle>
            <CardDescription>
              Manage your blockchain-verified dating profiles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {nftProfiles.map((nft) => (
                <div key={nft.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-semibold">{nft.name}</h4>
                    {nft.verified && (
                      <Badge className="bg-green-100 text-green-800">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="space-y-2">
                    {nft.attributes.map((attr, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{attr.trait_type}:</span>
                        <span className="font-medium">{attr.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-primary" />
            Token Economics
          </CardTitle>
          <CardDescription>
            Earn and spend tokens for enhanced dating features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">500</div>
              <div className="text-sm text-muted-foreground">LOVE Tokens</div>
              <div className="text-xs mt-1">Available Balance</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-secondary">25</div>
              <div className="text-sm text-muted-foreground">Super Likes</div>
              <div className="text-xs mt-1">Premium Features</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-accent">12</div>
              <div className="text-sm text-muted-foreground">Verifications</div>
              <div className="text-xs mt-1">Trust Score</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}