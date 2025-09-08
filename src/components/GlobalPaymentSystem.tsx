import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Globe, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  regions: string[];
  currencies: string[];
}

interface PricingTier {
  id: string;
  name: string;
  basePrice: number;
  currency: string;
  features: string[];
}

export const GlobalPaymentSystem: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [selectedCurrency, setCurrency] = useState('USD');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([]);
  const [taxRate, setTaxRate] = useState(0);

  const countries = [
    { code: 'US', name: 'United States', currency: 'USD', tax: 0.0875 },
    { code: 'GB', name: 'United Kingdom', currency: 'GBP', tax: 0.20 },
    { code: 'DE', name: 'Germany', currency: 'EUR', tax: 0.19 },
    { code: 'FR', name: 'France', currency: 'EUR', tax: 0.20 },
    { code: 'AU', name: 'Australia', currency: 'AUD', tax: 0.10 },
    { code: 'CA', name: 'Canada', currency: 'CAD', tax: 0.13 },
    { code: 'JP', name: 'Japan', currency: 'JPY', tax: 0.10 },
    { code: 'IN', name: 'India', currency: 'INR', tax: 0.18 }
  ];

  useEffect(() => {
    const country = countries.find(c => c.code === selectedCountry);
    if (country) {
      setCurrency(country.currency);
      setTaxRate(country.tax);
    }
    loadPaymentMethods();
    loadPricingTiers();
  }, [selectedCountry]);

  const loadPaymentMethods = () => {
    const methods: PaymentMethod[] = [
      {
        id: 'card',
        name: 'Credit/Debit Card',
        icon: '💳',
        regions: ['US', 'GB', 'DE', 'FR', 'AU', 'CA', 'JP', 'IN'],
        currencies: ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'INR']
      },
      {
        id: 'paypal',
        name: 'PayPal',
        icon: '🔵',
        regions: ['US', 'GB', 'DE', 'FR', 'AU', 'CA'],
        currencies: ['USD', 'EUR', 'GBP', 'AUD', 'CAD']
      },
      {
        id: 'apple_pay',
        name: 'Apple Pay',
        icon: '🍎',
        regions: ['US', 'GB', 'DE', 'FR', 'AU', 'CA', 'JP'],
        currencies: ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY']
      },
      {
        id: 'google_pay',
        name: 'Google Pay',
        icon: '🔍',
        regions: ['US', 'GB', 'DE', 'FR', 'AU', 'CA', 'IN'],
        currencies: ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'INR']
      },
      {
        id: 'sepa',
        name: 'SEPA Direct Debit',
        icon: '🏦',
        regions: ['DE', 'FR'],
        currencies: ['EUR']
      },
      {
        id: 'upi',
        name: 'UPI',
        icon: '🇮🇳',
        regions: ['IN'],
        currencies: ['INR']
      }
    ];
    
    setPaymentMethods(methods.filter(m => 
      m.regions.includes(selectedCountry) && m.currencies.includes(selectedCurrency)
    ));
  };

  const loadPricingTiers = () => {
    const baseTiers = [
      { id: 'basic', name: 'Basic Match', basePrice: 9.99, features: ['5 matches/day', 'Basic messaging'] },
      { id: 'premium', name: 'Premium Connect', basePrice: 29.99, features: ['Unlimited matches', 'AI coaching', 'Video calls'] },
      { id: 'elite', name: 'Elite Concierge', basePrice: 99.99, features: ['Personal matchmaker', 'Profile optimization', 'Date planning'] }
    ];

    const exchangeRates: Record<string, number> = {
      'USD': 1,
      'EUR': 0.85,
      'GBP': 0.73,
      'AUD': 1.45,
      'CAD': 1.25,
      'JPY': 110,
      'INR': 74
    };

    const tiers = baseTiers.map(tier => ({
      ...tier,
      basePrice: tier.basePrice * (exchangeRates[selectedCurrency] || 1),
      currency: selectedCurrency
    }));

    setPricingTiers(tiers);
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const calculateTotalPrice = (basePrice: number) => {
    const subtotal = basePrice;
    const tax = subtotal * taxRate;
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleSubscribe = async (tierId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId: tierId,
          currency: selectedCurrency,
          country: selectedCountry,
          taxRate: taxRate
        }
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment setup failed. Please try again.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Globe className="h-6 w-6 text-blue-500" />
            Global Payment Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Country/Region</label>
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {countries.map(country => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Currency</label>
              <Badge variant="secondary" className="p-2">
                {selectedCurrency}
              </Badge>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Available Payment Methods
              </h3>
              <div className="space-y-3">
                {paymentMethods.map(method => (
                  <div key={method.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    <span className="text-2xl">{method.icon}</span>
                    <span className="font-medium">{method.name}</span>
                    <Badge variant="outline" className="ml-auto">
                      <Shield className="h-3 w-3 mr-1" />
                      Secure
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Tax Information</h3>
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>Tax Rate:</span>
                  <span>{(taxRate * 100).toFixed(1)}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {selectedCountry === 'US' && 'Sales tax varies by state'}
                  {selectedCountry === 'GB' && 'UK VAT included'}
                  {['DE', 'FR'].includes(selectedCountry) && 'EU VAT included'}
                  {selectedCountry === 'AU' && 'GST included'}
                  {selectedCountry === 'CA' && 'HST/PST varies by province'}
                  {selectedCountry === 'IN' && 'GST included'}
                  {selectedCountry === 'JP' && 'Consumption tax included'}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        {pricingTiers.map(tier => {
          const pricing = calculateTotalPrice(tier.basePrice);
          return (
            <Card key={tier.id} className="relative">
              <CardHeader>
                <CardTitle>{tier.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold">
                    {formatPrice(pricing.total, tier.currency)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Subtotal: {formatPrice(pricing.subtotal, tier.currency)}
                    {pricing.tax > 0 && (
                      <div>Tax: {formatPrice(pricing.tax, tier.currency)}</div>
                    )}
                  </div>
                </div>

                <ul className="space-y-2 text-sm">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button 
                  className="w-full" 
                  onClick={() => handleSubscribe(tier.id)}
                >
                  Subscribe Now
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};