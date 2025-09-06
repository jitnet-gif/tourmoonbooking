import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { DollarSign, ChevronDown } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'KRW', symbol: '₩', name: 'Korean Won' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
  { code: 'TWD', symbol: 'NT$', name: 'Taiwan Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
];

export default function CurrencySelector() {
  const { currentCurrency, setCurrency } = useI18n();
  const currentCurr = currencies.find(curr => curr.code === currentCurrency) || currencies[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-currency-selector"
        >
          <DollarSign className="w-4 h-4" />
          <span>{currentCurr.code} {currentCurr.symbol}</span>
          <ChevronDown className="w-3 h-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48" data-testid="dropdown-currency-menu">
        {currencies.map((currency) => (
          <DropdownMenuItem
            key={currency.code}
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setCurrency(currency.code)}
            data-testid={`option-currency-${currency.code}`}
          >
            <span className={currentCurrency === currency.code ? 'font-medium' : ''}>
              {currency.name}
            </span>
            <span className="text-muted-foreground">
              {currency.code} {currency.symbol}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
