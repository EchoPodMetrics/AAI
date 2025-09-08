import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, ExternalLink, Heart, ShoppingBag, Sparkles, Globe, Star } from "lucide-react";

interface TrendingItem {
  id: string;
  title: string;
  description: string;
  category: string;
  source: string;
  url: string;
  price?: number;
  affiliateUrl?: string;
  trending_score: number;
  image_url?: string;
  tags: string[];
  date_discovered: string;
}

interface TrendingData {
  dating_tips: TrendingItem[];
  products: TrendingItem[];
  experiences: TrendingItem[];
  lifestyle: TrendingItem[];
}

export default function TrendingContentHub() {
  const [trendingData, setTrendingData] = useState<TrendingData>({
    dating_tips: [],
    products: [],
    experiences: [],
    lifestyle: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dating_tips");
  const { toast } = useToast();

  useEffect(() => {
    loadTrendingContent();
  }, []);

  const loadTrendingContent = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('trending-content-scanner', {
        body: { action: 'get_trending', categories: ['dating_tips', 'products', 'experiences', 'lifestyle'] }
      });

      if (error) throw error;

      setTrendingData(data);
    } catch (error) {
      console.error('Error loading trending content:', error);
      toast({
        title: "Error Loading Trends",
        description: "Failed to load trending content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseClick = async (item: TrendingItem) => {
    try {
      // Track the click and potentially earn finder's fee
      const { data, error } = await supabase.functions.invoke('affiliate-tracker', {
        body: {
          action: 'track_click',
          item_id: item.id,
          item_url: item.url,
          affiliate_url: item.affiliateUrl,
          price: item.price,
          category: item.category
        }
      });

      if (error) throw error;

      // Open affiliate link or regular URL
      window.open(item.affiliateUrl || item.url, '_blank');

      toast({
        title: "Redirecting...",
        description: "Opening the product page. AmorifyAI may earn a small commission.",
      });
    } catch (error) {
      console.error('Error tracking purchase:', error);
      // Still open the link even if tracking fails
      window.open(item.url, '_blank');
    }
  };

  const renderTrendingItems = (items: TrendingItem[]) => {
    if (loading) {
      return Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className="h-64">
          <CardHeader>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-20 w-full mb-4" />
            <Skeleton className="h-8 w-full" />
          </CardContent>
        </Card>
      ));
    }

    return items.map((item) => (
      <Card key={item.id} className="group hover:shadow-lg transition-all duration-300 border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                {item.title}
              </CardTitle>
              <CardDescription className="text-sm mt-1">
                {item.source} • {new Date(item.date_discovered).toLocaleDateString()}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-1 ml-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{item.trending_score}</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          {item.image_url && (
            <div className="w-full h-32 bg-muted rounded-lg mb-3 overflow-hidden">
              <img 
                src={item.image_url} 
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          )}
          
          <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
            {item.description}
          </p>
          
          <div className="flex flex-wrap gap-1 mb-3">
            {item.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {item.price && (
                <span className="font-semibold text-primary">
                  ${item.price}
                </span>
              )}
              <Badge variant="outline" className="text-xs">
                {item.category}
              </Badge>
            </div>
            
            <Button 
              size="sm" 
              onClick={() => handlePurchaseClick(item)}
              className="group-hover:shadow-md transition-all"
            >
              {item.price ? (
                <>
                  <ShoppingBag className="h-4 w-4 mr-1" />
                  View
                </>
              ) : (
                <>
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Read
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    ));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Trending Now</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Your AI concierge continuously scans the internet to bring you the hottest trends, 
          products, and services in dating and lifestyle.
        </p>
        <div className="flex items-center justify-center space-x-2 mt-2 text-sm text-muted-foreground">
          <Globe className="h-4 w-4" />
          <span>Updated every hour • Commission earned on purchases helps keep our service free</span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dating_tips" className="flex items-center space-x-2">
            <Heart className="h-4 w-4" />
            <span>Dating Tips</span>
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center space-x-2">
            <ShoppingBag className="h-4 w-4" />
            <span>Products</span>
          </TabsTrigger>
          <TabsTrigger value="experiences" className="flex items-center space-x-2">
            <Star className="h-4 w-4" />
            <span>Experiences</span>
          </TabsTrigger>
          <TabsTrigger value="lifestyle" className="flex items-center space-x-2">
            <Sparkles className="h-4 w-4" />
            <span>Lifestyle</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dating_tips" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderTrendingItems(trendingData.dating_tips)}
          </div>
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderTrendingItems(trendingData.products)}
          </div>
        </TabsContent>

        <TabsContent value="experiences" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderTrendingItems(trendingData.experiences)}
          </div>
        </TabsContent>

        <TabsContent value="lifestyle" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderTrendingItems(trendingData.lifestyle)}
          </div>
        </TabsContent>
      </Tabs>

      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">How It Works</h3>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Our AI continuously monitors trending topics, products, and services across the internet. 
              When you make purchases through our recommendations, AmorifyAI earns a small commission 
              (minimum $1 or 1% of purchase price, whichever is greater) which helps us keep improving our service.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}