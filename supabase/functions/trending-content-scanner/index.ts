import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { action, categories } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    if (action === 'get_trending') {
      // Simulate trending content - in production, this would scan real sources
      const mockTrendingData = {
        dating_tips: [
          {
            id: 'dt1',
            title: 'The Psychology of First Impressions in Online Dating',
            description: 'New research reveals the key elements that make profiles 3x more likely to get matches.',
            category: 'dating_tips',
            source: 'Psychology Today',
            url: 'https://psychologytoday.com/dating-psychology',
            trending_score: 95,
            tags: ['psychology', 'profiles', 'first impressions'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'dt2',
            title: 'Winter Date Ideas That Actually Create Connection',
            description: 'Skip the basic coffee dates. These science-backed activities boost oxytocin and create real bonds.',
            category: 'dating_tips',
            source: 'Elite Daily',
            url: 'https://elitedaily.com/winter-date-ideas',
            trending_score: 88,
            tags: ['date ideas', 'winter', 'connection'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'dt3',
            title: 'The Art of Flirting: What Body Language Experts Say Works',
            description: 'Master the subtle signals that create attraction without being obvious.',
            category: 'dating_tips',
            source: 'Cosmopolitan',
            url: 'https://cosmopolitan.com/flirting-body-language',
            trending_score: 92,
            tags: ['flirting', 'body language', 'attraction'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          }
        ],
        products: [
          {
            id: 'p1',
            title: 'Premium Dating Profile Photo Shoot',
            description: 'Professional photographers specializing in dating profiles. Get photos that get matches.',
            category: 'products',
            source: 'PhotoLove',
            url: 'https://photolove.com/dating-photos',
            affiliateUrl: 'https://photolove.com/dating-photos?ref=amorify',
            price: 299,
            trending_score: 87,
            tags: ['photography', 'profile photos', 'professional'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'p2',
            title: 'Confidence Boosting Fragrance Collection',
            description: 'Scientifically formulated scents designed to increase confidence and attractiveness.',
            category: 'products',
            source: 'Scent & Sensibility',
            url: 'https://scentandsensibility.com/confidence',
            affiliateUrl: 'https://scentandsensibility.com/confidence?ref=amorify',
            price: 89,
            trending_score: 79,
            tags: ['fragrance', 'confidence', 'attraction'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'p3',
            title: 'Dating Wardrobe Styling Service',
            description: 'Personal stylists who specialize in creating attractive, authentic looks for dating.',
            category: 'products',
            source: 'StyleMatch',
            url: 'https://stylematch.com/dating-style',
            affiliateUrl: 'https://stylematch.com/dating-style?ref=amorify',
            price: 199,
            trending_score: 84,
            tags: ['styling', 'wardrobe', 'fashion'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          }
        ],
        experiences: [
          {
            id: 'e1',
            title: 'Cooking Classes for Couples',
            description: 'Learn to cook together in these romantic, hands-on culinary experiences.',
            category: 'experiences',
            source: 'CulinaryLove',
            url: 'https://culinarylove.com/couples-classes',
            affiliateUrl: 'https://culinarylove.com/couples-classes?ref=amorify',
            price: 150,
            trending_score: 91,
            tags: ['cooking', 'couples', 'date activity'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'e2',
            title: 'Wine Tasting & Vineyard Tours',
            description: 'Romantic wine experiences perfect for first dates or special occasions.',
            category: 'experiences',
            source: 'VineRomance',
            url: 'https://vineromance.com/wine-tours',
            affiliateUrl: 'https://vineromance.com/wine-tours?ref=amorify',
            price: 120,
            trending_score: 85,
            tags: ['wine', 'romantic', 'vineyard'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'e3',
            title: 'Dance Lessons for Beginners',
            description: 'Learn ballroom, salsa, or swing dancing in a fun, low-pressure environment.',
            category: 'experiences',
            source: 'DanceConnect',
            url: 'https://danceconnect.com/beginner-classes',
            affiliateUrl: 'https://danceconnect.com/beginner-classes?ref=amorify',
            price: 80,
            trending_score: 77,
            tags: ['dancing', 'lessons', 'social'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          }
        ],
        lifestyle: [
          {
            id: 'l1',
            title: 'Meditation App for Better Relationships',
            description: 'Mindfulness practices specifically designed to improve communication and emotional intelligence.',
            category: 'lifestyle',
            source: 'MindfulLove',
            url: 'https://mindfullove.com/relationship-meditation',
            affiliateUrl: 'https://mindfullove.com/relationship-meditation?ref=amorify',
            price: 9.99,
            trending_score: 82,
            tags: ['meditation', 'mindfulness', 'relationships'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'l2',
            title: 'Fitness Programs for Confidence',
            description: 'Workout routines designed to boost self-esteem and physical attractiveness.',
            category: 'lifestyle',
            source: 'ConfidentFit',
            url: 'https://confidentfit.com/confidence-programs',
            affiliateUrl: 'https://confidentfit.com/confidence-programs?ref=amorify',
            price: 49,
            trending_score: 75,
            tags: ['fitness', 'confidence', 'health'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          },
          {
            id: 'l3',
            title: 'Personal Development Book Club',
            description: 'Monthly book selections focused on building charisma, confidence, and social skills.',
            category: 'lifestyle',
            source: 'CharismaBooks',
            url: 'https://charismabooks.com/book-club',
            affiliateUrl: 'https://charismabooks.com/book-club?ref=amorify',
            price: 24.99,
            trending_score: 70,
            tags: ['books', 'personal development', 'charisma'],
            date_discovered: new Date().toISOString(),
            image_url: '/api/placeholder/400/200'
          }
        ]
      };

      return new Response(
        JSON.stringify(mockTrendingData),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    if (action === 'scan_trends') {
      // In production, this would use web scraping, APIs, or RSS feeds
      // to scan trending content from various sources
      console.log('Scanning trends from sources...')
      
      // For now, return a success response
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Trend scanning initiated',
          scanned_sources: ['reddit', 'twitter', 'google_trends', 'news_apis']
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})