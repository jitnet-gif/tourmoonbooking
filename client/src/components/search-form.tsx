import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/hooks/useI18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, MapPin, Users, Ship, Droplets, Star, Search } from "lucide-react";

export default function SearchForm() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  
  const searchTabs = useMemo(() => [
    { id: 'ocean', label: t('nav.ocean-cruise', '오션 크루즈'), icon: Ship },
    { id: 'river', label: t('nav.river-cruise', '리버 크루즈'), icon: Droplets },
    { id: 'special', label: t('nav.special-offers', '특가 상품'), icon: Star },
  ], [t]);
  const [activeTab, setActiveTab] = useState('ocean');
  const [formData, setFormData] = useState({
    destination: '',
    region: '',
    cruiseType: 'Ocean',
    cruiseLineId: '',
    departureDate: '',
    guests: '2 Adults',
    duration: '',
    priceRange: '',
    theme: '',
  });

  const { data: regions } = useQuery({
    queryKey: ["/api/regions"],
  });

  const { data: cruiseLines } = useQuery({
    queryKey: ["/api/cruise-lines"],
  });

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setFormData(prev => ({
      ...prev,
      cruiseType: tabId === 'river' ? 'River' : 'Ocean'
    }));
  };

  const handleSearch = () => {
    const searchParams = new URLSearchParams();
    
    if (formData.destination) searchParams.set('destination', formData.destination);
    if (formData.region) searchParams.set('region', formData.region);
    if (formData.cruiseType) searchParams.set('cruiseType', formData.cruiseType);
    if (formData.cruiseLineId) searchParams.set('cruiseLineId', formData.cruiseLineId);
    if (formData.departureDate) searchParams.set('departureDate', formData.departureDate);
    if (formData.duration) searchParams.set('duration', formData.duration);
    if (formData.priceRange) searchParams.set('priceRange', formData.priceRange);
    if (formData.theme) searchParams.set('theme', formData.theme);
    if (activeTab === 'special') searchParams.set('isSpecialOffer', 'true');
    
    setLocation(`/search?${searchParams.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Tabs */}
      <div className="bg-white rounded-t-lg p-1 mb-0 inline-flex" data-testid="search-tabs">
        {searchTabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center space-x-2 px-6 py-3 rounded-md font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-secondary to-primary text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => handleTabChange(tab.id)}
              data-testid={`tab-${tab.id}`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      
      {/* Search Form */}
      <Card className="bg-white rounded-b-lg rounded-tr-lg shadow-2xl">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
            {/* Destination */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                {t('search.destination', '목적지')}
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Select 
                  value={formData.region} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, region: value }))}
                >
                  <SelectTrigger className="pl-10" data-testid="select-destination">
                    <SelectValue placeholder={t('search.select-destination', '목적지 선택')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any" data-testid="option-any-destination">{t('search.all-destinations', '모든 목적지')}</SelectItem>
                    {Array.isArray(regions) && regions.map((region: string) => (
                      <SelectItem key={region} value={region} data-testid={`option-region-${region}`}>
                        {region}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Sailing Dates */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                {t('search.sailing-dates', '출항일')}
              </Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  className="pl-10"
                  value={formData.departureDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, departureDate: e.target.value }))}
                  data-testid="input-sailing-date"
                />
              </div>
            </div>
            
            {/* Cruise Line (for Ocean/River) or Price Range (for Special) */}
            {activeTab !== 'special' ? (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">
                  {t('search.cruise-line', '크루즈 라인')}
                </Label>
                <div className="relative">
                  <Ship className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Select 
                    value={formData.cruiseLineId} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, cruiseLineId: value }))}
                  >
                    <SelectTrigger className="pl-10" data-testid="select-cruise-line">
                      <SelectValue placeholder={t('search.select-cruise-line', '크루즈 라인 선택')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any" data-testid="option-any-cruise-line">{t('search.all-cruise-lines', '모든 크루즈 라인')}</SelectItem>
                      {Array.isArray(cruiseLines) && cruiseLines.map((line: any) => (
                        <SelectItem key={line.id} value={line.id} data-testid={`option-cruise-line-${line.code}`}>
                          {line.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">
                  {t('search.price-range', '가격 범위')}
                </Label>
                <div className="relative">
                  <Star className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Select defaultValue="any">
                    <SelectTrigger className="pl-10" data-testid="select-price-range">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any" data-testid="option-any-price">{t('search.all-prices', '모든 가격')}</SelectItem>
                      <SelectItem value="under-1000" data-testid="option-under-1000">{t('search.under-1m', '100만원 미만')}</SelectItem>
                      <SelectItem value="1000-3000" data-testid="option-1000-3000">{t('search.1m-3m', '100만원 - 300만원')}</SelectItem>
                      <SelectItem value="over-3000" data-testid="option-over-3000">{t('search.over-3m', '300만원 이상')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            
            {/* Guests */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                {t('search.guests', '승객')}
              </Label>
              <div className="relative">
                <Users className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Select 
                  value={formData.guests} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, guests: value }))}
                >
                  <SelectTrigger className="pl-10" data-testid="select-guests">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 Adult" data-testid="option-1-adult">{t('search.1-adult', '성인 1명')}</SelectItem>
                    <SelectItem value="2 Adults" data-testid="option-2-adults">{t('search.2-adults', '성인 2명')}</SelectItem>
                    <SelectItem value="2 Adults, 1 Child" data-testid="option-2-adults-1-child">{t('search.2-adults-1-child', '성인 2명, 아동 1명')}</SelectItem>
                    <SelectItem value="2 Adults, 2 Children" data-testid="option-2-adults-2-children">{t('search.2-adults-2-children', '성인 2명, 아동 2명')}</SelectItem>
                    <SelectItem value="3 Adults" data-testid="option-3-adults">{t('search.3-adults', '성인 3명')}</SelectItem>
                    <SelectItem value="4 Adults" data-testid="option-4-adults">{t('search.4-adults', '성인 4명')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Duration Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                {t('search.trip-duration', '여행 기간')}
              </Label>
              <Select 
                value={formData.duration} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, duration: value }))}
              >
                <SelectTrigger data-testid="select-duration">
                  <SelectValue placeholder={t('search.select-duration', '기간 선택')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" data-testid="option-any-duration">{t('search.all-durations', '모든 기간')}</SelectItem>
                  <SelectItem value="3-5" data-testid="option-short">{t('search.3-5-nights', '3-5박')}</SelectItem>
                  <SelectItem value="6-9" data-testid="option-medium">{t('search.6-9-nights', '6-9박')}</SelectItem>
                  <SelectItem value="10-14" data-testid="option-long">{t('search.10-14-nights', '10-14박')}</SelectItem>
                  <SelectItem value="15+" data-testid="option-extended">{t('search.15-plus-nights', '15박 이상')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Price Range Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                {t('search.price-range', '가격 범위')}
              </Label>
              <Select 
                value={formData.priceRange} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, priceRange: value }))}
              >
                <SelectTrigger data-testid="select-price-range">
                  <SelectValue placeholder={t('search.select-price', '가격 선택')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" data-testid="option-any-price">{t('search.all-prices', '모든 가격')}</SelectItem>
                  <SelectItem value="under-500000" data-testid="option-budget">{t('search.under-500k', '50만원 미만')}</SelectItem>
                  <SelectItem value="500000-1000000" data-testid="option-mid">{t('search.500k-1m', '50-100만원')}</SelectItem>
                  <SelectItem value="1000000-2000000" data-testid="option-premium">{t('search.1m-2m', '100-200만원')}</SelectItem>
                  <SelectItem value="over-2000000" data-testid="option-luxury">{t('search.over-2m', '200만원 이상')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Search Button */}
          <div className="mt-6 flex justify-center">
            <Button 
              onClick={handleSearch}
              className="bg-gradient-to-r from-secondary via-secondary to-primary hover:from-secondary/90 hover:via-secondary/90 hover:to-primary/90 text-white px-10 py-4 rounded-lg font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-3 min-w-max"
              data-testid="button-search-cruises"
            >
              <Search className="w-5 h-5" />
              <span>{t('search.search-button', '크루즈 검색')}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
