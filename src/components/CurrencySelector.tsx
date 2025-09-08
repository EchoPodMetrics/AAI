import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getUserCurrency, setUserCurrency, getCurrencyInfo, AVAILABLE_CURRENCIES, type Currency } from "@/utils/currency";

interface CurrencySelectorProps {
  onCurrencyChange?: (currency: Currency) => void;
  className?: string;
}

export default function CurrencySelector({ onCurrencyChange, className }: CurrencySelectorProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('USD');

  useEffect(() => {
    const current = getUserCurrency();
    setSelectedCurrency(current);
  }, []);

  const handleCurrencyChange = (currency: Currency) => {
    setSelectedCurrency(currency);
    setUserCurrency(currency);
    onCurrencyChange?.(currency);
  };

  const currentInfo = getCurrencyInfo(selectedCurrency);

  return (
    <div className={className}>
      <Select value={selectedCurrency} onValueChange={handleCurrencyChange}>
        <SelectTrigger className="w-32">
          <SelectValue>
            <span className="flex items-center gap-1">
              {currentInfo.symbol} {currentInfo.code}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {AVAILABLE_CURRENCIES.map((currency) => {
            const info = getCurrencyInfo(currency);
            return (
              <SelectItem key={currency} value={currency}>
                <span className="flex items-center gap-2">
                  {info.symbol} {info.code}
                  <span className="text-muted-foreground">({info.name})</span>
                </span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}