import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, Clock, Coins, Ship, Users } from "lucide-react";

interface CruiseCardProps {
  cruise: {
    id: string;
    name: string;
    description: string;
    cruiseLine: string;
    shipName: string;
    duration: number;
    region: string;
    departureDate: string;
    returnDate: string;
    departurePort: string;
    basePrice: string;
    currency: string;
    isSpecialOffer: boolean;
    discountPercentage: number;
    images: string[];
    tags: string[];
    highlights: string[];
    availableSlots: number;
  };
  featured?: boolean;
}

export default function CruiseCard({ cruise, featured = false }: CruiseCardProps) {
  const mainImage = cruise.images?.[0] || 'https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250';
  
  return (
    <Card 
      className={`overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer ${
        featured ? 'border-secondary/20' : ''
      }`}
      onClick={() => window.location.href = `/cruise/${cruise.id}`}
      data-testid={`cruise-card-${cruise.id}`}
    >
      {/* Cruise Image */}
      <div className="relative">
        <img
          src={mainImage}
          alt={cruise.name}
          className="w-full h-48 object-cover"
          data-testid={`img-cruise-${cruise.id}`}
        />
        
        {/* Overlay Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {cruise.isSpecialOffer && (
            <Badge className="bg-red-600 hover:bg-red-700" data-testid={`badge-special-offer-${cruise.id}`}>
              특가
            </Badge>
          )}
          {cruise.discountPercentage > 0 && (
            <Badge className="bg-orange-600 hover:bg-orange-700" data-testid={`badge-discount-${cruise.id}`}>
              {cruise.discountPercentage}% OFF
            </Badge>
          )}
          {featured && (
            <Badge className="bg-yellow-600 hover:bg-yellow-700" data-testid={`badge-featured-${cruise.id}`}>
              추천
            </Badge>
          )}
        </div>
        
        {/* Available Slots */}
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-white/90 text-foreground" data-testid={`badge-slots-${cruise.id}`}>
            남은 자리 {cruise.availableSlots}석
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-6 flex flex-col h-full">
        {/* Cruise Title & Info */}
        <div className="mb-4">
          <h3 className="font-bold text-lg mb-2 line-clamp-2" data-testid={`text-cruise-name-${cruise.id}`}>
            {cruise.name}
          </h3>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
            <div className="flex items-center space-x-1">
              <Ship className="w-4 h-4" />
              <span data-testid={`text-cruise-line-${cruise.id}`}>
                {cruise.cruiseLine} - {cruise.shipName}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-1 text-sm text-muted-foreground mb-3">
            <MapPin className="w-4 h-4" />
            <span data-testid={`text-departure-port-${cruise.id}`}>
              {cruise.departurePort}에서 출발
            </span>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span data-testid={`text-departure-date-${cruise.id}`}>
                {new Date(cruise.departureDate).toLocaleDateString()} - {new Date(cruise.returnDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span data-testid={`text-duration-${cruise.id}`}>
                {cruise.duration}박
              </span>
            </div>
          </div>
        </div>
        
        {/* Description */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-3" data-testid={`text-description-${cruise.id}`}>
          {cruise.description}
        </p>
        
        {/* Price & Points */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-1 text-sm text-secondary">
            <Coins className="w-4 h-4" />
            <span data-testid={`text-points-${cruise.id}`}>
              +{Math.floor(parseFloat(cruise.basePrice) / 10)} 포인트 적립
            </span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary" data-testid={`text-price-${cruise.id}`}>
              {cruise.currency} {cruise.basePrice}
            </div>
            <div className="text-xs text-muted-foreground">1인당</div>
          </div>
        </div>
        
        {/* Tags */}
        {cruise.tags && cruise.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4" data-testid={`tags-${cruise.id}`}>
            {cruise.tags.slice(0, 3).map((tag, index) => (
              <Badge 
                key={index} 
                variant="secondary" 
                className="text-xs"
                data-testid={`tag-${cruise.id}-${index}`}
              >
                #{tag}
              </Badge>
            ))}
            {cruise.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs" data-testid={`tag-more-${cruise.id}`}>
                +{cruise.tags.length - 3}개 더
              </Badge>
            )}
          </div>
        )}
        
        {/* Enhanced CTA Button */}
        <div className="mt-auto pt-4">
          <Button 
            className="w-full bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300"
            onClick={(e) => {
              e.stopPropagation();
              window.location.href = `/cruise/${cruise.id}`;
            }}
            data-testid={`button-view-details-${cruise.id}`}
          >
            자세히 보기 및 예약
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
