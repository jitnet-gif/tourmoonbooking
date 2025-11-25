import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, MapPin, Ship, Users, Clock, Star, Anchor, Utensils, Wifi, Car, Wand2, Loader2, Camera, Upload, X } from "lucide-react";
import { useCruiseTranslations } from "@/hooks/useCruiseTranslations";
import { useI18n } from "@/hooks/useI18n";

export default function CruiseDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { translateCruiseData } = useCruiseTranslations();
  const { formatCurrency, currentLanguage, currentCurrency, t } = useI18n();
  
  const [selectedCabin, setSelectedCabin] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'stripe' | 'crypto'>('stripe');
  const [selectedCrypto, setSelectedCrypto] = useState('USDC');
  const [bookingData, setBookingData] = useState({
    adults: 2,
    children: 0,
    infants: 0,
  });
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [generatingPhotosFor, setGeneratingPhotosFor] = useState<number | null>(null);
  const [portPhotos, setPortPhotos] = useState<Record<number, string[]>>({});
  const [uploadingFor, setUploadingFor] = useState<number | null>(null);
  const [showUploadFor, setShowUploadFor] = useState<number | null>(null);

  const { data: cruise, isLoading: cruiseLoading, error } = useQuery<any>({
    queryKey: ["/api/cruises", id],
    enabled: !!id,
  });

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      return await apiRequest("POST", "/api/bookings", bookingData);
    },
    onSuccess: () => {
      toast({
        title: t('detail.booking-success', 'Booking Successful!'),
        description: t('detail.booking-success-desc', 'Your cruise has been booked successfully. Check your email for confirmation.'),
      });
      setIsBookingOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t('detail.booking-failed', 'Booking Failed'),
        description: t('detail.booking-failed-desc', 'Failed to book cruise. Please try again.'),
        variant: "destructive",
      });
    },
  });

  const handleBooking = () => {
    if (!selectedCabin) {
      toast({
        title: "Select Cabin",
        description: "Please select a cabin category to proceed with booking.",
        variant: "destructive",
      });
      return;
    }

    const cabin = cruise.cabinCategories.find((c: any) => c.id === selectedCabin);
    const totalPrice = Math.round((parseFloat(cabin.price) * bookingData.adults + (parseFloat(cabin.price) * 0.7 * bookingData.children)) * 100) / 100;

    bookingMutation.mutate({
      sailingId: cruise.id,
      cabinCategoryId: selectedCabin,
      totalPrice: totalPrice.toString(),
      currency: cruise.currency || 'USD',
      adults: bookingData.adults,
      children: bookingData.children,
      infants: bookingData.infants,
    });
  };

  const handleGeneratePortPhotos = async (dayIndex: number, destination: string) => {
    try {
      setGeneratingPhotosFor(dayIndex);
      const response = await apiRequest("POST", `/api/ports/${dayIndex}/generate-photos`, {
        destinationName: destination,
      });
      
      if (response && typeof response === 'object' && 'photos' in response && Array.isArray((response as any).photos)) {
        const photos = (response as any).photos;
        setPortPhotos(prev => ({
          ...prev,
          [dayIndex]: photos
        }));
        toast({
          title: t('detail.photos-generated', 'Photos Generated'),
          description: `${photos.length} photos created for ${destination}`,
        });
      }
    } catch (error) {
      toast({
        title: t('detail.generation-failed', 'Generation Failed'),
        description: "Failed to generate photos. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingPhotosFor(null);
    }
  };

  const handleUploadPortPhoto = async (dayIndex: number, file: File) => {
    try {
      setUploadingFor(dayIndex);
      
      // Convert image to base64 URL for display
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        if (result && typeof result === 'string') {
          setPortPhotos(prev => ({
            ...prev,
            [dayIndex]: [...(prev[dayIndex] || []), result]
          }));
          toast({
            title: t('detail.photo-uploaded', 'Photo Uploaded'),
            description: 'Your photo has been added to the port.',
          });
          setShowUploadFor(null);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        title: t('detail.upload-failed', 'Upload Failed'),
        description: "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploadingFor(null);
    }
  };

  if (cruiseLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-64 bg-muted rounded-xl"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-8 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-32 bg-muted rounded"></div>
              </div>
              <div className="space-y-4">
                <div className="h-48 bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !cruise) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <Ship className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Cruise not found</h3>
              <p className="text-muted-foreground mb-4">
                The cruise you're looking for doesn't exist or has been removed.
              </p>
              <Button asChild>
                <a href="/search">Browse Other Cruises</a>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const mainImage = cruise.images?.[0] || cruise.shipDetails?.images?.[0] || 'https://images.unsplash.com/photo-1570115038989-3be5c5b47f5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=400';

  return (
    <div key={`${currentLanguage}-${currentCurrency}`} className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Image */}
      <section className="relative h-64 md:h-96">
        <img
          src={mainImage}
          alt={cruise.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-end">
          <div className="max-w-7xl mx-auto px-4 pb-8">
            <div className="text-white">
              <div className="flex items-center space-x-2 mb-2">
                {cruise.isSpecialOffer && (
                  <Badge className="bg-red-600 hover:bg-red-700" data-testid="badge-special-offer">
                    Special Offer
                  </Badge>
                )}
                <Badge variant="secondary" data-testid="badge-cruise-type">
                  {cruise.cruiseType} Cruise
                </Badge>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-cruise-name">
                {translateCruiseData(cruise.name)}
              </h1>
              <div className="flex items-center space-x-4 text-lg">
                <div className="flex items-center space-x-1">
                  <Ship className="w-5 h-5" />
                  <span data-testid="text-cruise-line">{translateCruiseData(cruise.cruiseLine)} - {translateCruiseData(cruise.shipName)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-5 h-5" />
                  <span data-testid="text-duration">{cruise.duration} Nights</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview" data-testid="tab-overview">{t('detail.overview', 'Overview')}</TabsTrigger>
                <TabsTrigger value="itinerary" data-testid="tab-itinerary">{t('detail.itinerary', 'Itinerary')}</TabsTrigger>
                <TabsTrigger value="ship" data-testid="tab-ship">{t('nav.ocean-cruise', 'Ship')}</TabsTrigger>
                <TabsTrigger value="cabins" data-testid="tab-cabins">{t('search.guests', 'Cabins')}</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-4">{t('detail.overview', 'Cruise Overview')}</h3>
                    <p className="text-muted-foreground mb-6" data-testid="text-description">
                      {translateCruiseData(cruise.description)}
                    </p>
                    
                    {cruise.highlights && cruise.highlights.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold mb-3">{t('detail.highlights', 'Highlights')}</h4>
                        <ul className="space-y-2">
                          {cruise.highlights.map((highlight: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2" data-testid={`highlight-${index}`}>
                              <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{translateCruiseData(highlight)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {cruise.inclusions && cruise.inclusions.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3">{t('detail.whats-included', "What's Included")}</h4>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {cruise.inclusions.map((inclusion: string, index: number) => (
                            <li key={index} className="flex items-center space-x-2" data-testid={`inclusion-${index}`}>
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm">{translateCruiseData(inclusion)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="itinerary" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-4">{t('detail.itinerary', 'Day by Day Itinerary')}</h3>
                    <div className="space-y-6">
                      {cruise.itinerary.map((day: any, dayIndex: number) => (
                        <div key={dayIndex} className="border-l-2 border-primary pl-4 pb-4" data-testid={`itinerary-day-${day.day}`}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold">
                                {day.day}
                              </div>
                              <div>
                                <h4 className="font-semibold">{day.isSeaDay ? t('detail.sea-day', 'Sea Day') : translateCruiseData(day.destination?.name || day.destination || '')}</h4>
                                {day.arrivalTime && day.departureTime && (
                                  <p className="text-sm text-muted-foreground">
                                    {day.arrivalTime} - {day.departureTime}
                                  </p>
                                )}
                              </div>
                            </div>
                            {!day.isSeaDay && (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setShowUploadFor(dayIndex)}
                                  className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow-md"
                                  data-testid={`button-card-upload-photo-${day.day}`}
                                  title={t('detail.upload-photo', 'Upload Photo')}
                                >
                                  <Camera className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() => handleGeneratePortPhotos(dayIndex, day.destination?.name || day.destination || `Port ${day.day}`)}
                                  disabled={generatingPhotosFor === dayIndex}
                                  className="flex items-center justify-center w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-600 text-white transition-colors shadow-md disabled:opacity-50"
                                  data-testid={`button-card-generate-photos-${day.day}`}
                                  title={t('detail.generate-photos', 'AI Photos')}
                                >
                                  {generatingPhotosFor === dayIndex ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                  ) : (
                                    <Wand2 className="w-5 h-5" />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Port Photos Section */}
                          <div className="mt-4 space-y-3">
                            {portPhotos[dayIndex]?.length > 0 && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-2">{t('detail.port-photos', 'Port Photos')}</p>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                  {portPhotos[dayIndex].map((photo: string, photoIndex: number) => (
                                    <div key={photoIndex} className="relative group">
                                      <img
                                        src={photo}
                                        alt={`Port ${photoIndex + 1}`}
                                        className="w-full h-24 object-cover rounded-md"
                                        data-testid={`port-photo-${dayIndex}-${photoIndex}`}
                                      />
                                      <button
                                        onClick={() => setPortPhotos(prev => ({
                                          ...prev,
                                          [dayIndex]: prev[dayIndex]?.filter((_, i) => i !== photoIndex) || []
                                        }))}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        data-testid={`button-delete-photo-${dayIndex}-${photoIndex}`}
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            <div className="flex flex-wrap gap-2 bg-gray-50 dark:bg-gray-900 p-3 rounded-md">
                              {showUploadFor === dayIndex ? (
                                <div className="flex items-center gap-2 w-full">
                                  <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      if (e.target.files?.[0]) {
                                        handleUploadPortPhoto(dayIndex, e.target.files[0]);
                                      }
                                    }}
                                    disabled={uploadingFor === dayIndex}
                                    data-testid={`input-upload-photo-${dayIndex}`}
                                    className="h-8 text-xs flex-1"
                                  />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowUploadFor(null)}
                                    data-testid={`button-cancel-upload-${dayIndex}`}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              ) : (
                                <>
                                  <Button
                                    variant="default"
                                    size="sm"
                                    onClick={() => setShowUploadFor(dayIndex)}
                                    className="flex items-center gap-1"
                                    data-testid={`button-upload-photo-${day.day}`}
                                  >
                                    <Camera className="w-4 h-4" />
                                    {t('detail.upload-photo', 'Upload Photo')}
                                  </Button>
                                  <Button
                                    variant="default"
                                    size="sm"
                                    onClick={() => handleGeneratePortPhotos(dayIndex, day.destination?.name || day.destination || `Port ${day.day}`)}
                                    disabled={generatingPhotosFor === dayIndex}
                                    className="flex items-center gap-1"
                                    data-testid={`button-generate-photos-${day.day}`}
                                  >
                                    {generatingPhotosFor === dayIndex ? (
                                      <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        {t('detail.generating', 'Generating...')}
                                      </>
                                    ) : (
                                      <>
                                        <Wand2 className="w-4 h-4" />
                                        {t('detail.generate-photos', 'AI Photos')}
                                      </>
                                    )}
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          {day.activities && day.activities.length > 0 && (
                            <ul className="text-sm text-muted-foreground space-y-1 ml-10">
                              {day.activities.map((activity: string, actIndex: number) => (
                                <li key={actIndex} data-testid={`activity-${day.day}-${actIndex}`}>
                                  • {translateCruiseData(activity)}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="ship" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-4">{t('detail.about-ship', 'About')} {translateCruiseData(cruise.shipName)}</h3>
                    
                    {cruise.shipDetails.images && cruise.shipDetails.images.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                        {cruise.shipDetails.images.slice(0, 6).map((image: string, index: number) => (
                          <img
                            key={index}
                            src={image}
                            alt={`${translateCruiseData(cruise.shipName)} ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                            data-testid={`ship-image-${index}`}
                          />
                        ))}
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <h4 className="font-semibold mb-3">{t('detail.ship-details', 'Ship Details')}</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>{t('detail.capacity', 'Capacity:')}</span>
                            <span data-testid="text-ship-capacity">{cruise.shipDetails.capacity} {t('detail.guests', 'guests')}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>{t('detail.year-built', 'Year Built:')}</span>
                            <span data-testid="text-ship-year">{cruise.shipDetails.yearBuilt}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground mb-6" data-testid="text-ship-description">
                      {translateCruiseData(cruise.shipDetails.description)}
                    </p>
                    
                    {cruise.shipDetails.amenities && cruise.shipDetails.amenities.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3">{t('detail.ship-amenities', 'Ship Amenities')}</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {cruise.shipDetails.amenities.map((amenity: string, index: number) => (
                            <div key={index} className="flex items-center space-x-2" data-testid={`ship-amenity-${index}`}>
                              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                                {amenity.toLowerCase().includes('restaurant') || amenity.toLowerCase().includes('dining') ? (
                                  <Utensils className="w-3 h-3 text-primary" />
                                ) : amenity.toLowerCase().includes('wifi') || amenity.toLowerCase().includes('internet') ? (
                                  <Wifi className="w-3 h-3 text-primary" />
                                ) : amenity.toLowerCase().includes('parking') || amenity.toLowerCase().includes('car') ? (
                                  <Car className="w-3 h-3 text-primary" />
                                ) : (
                                  <Star className="w-3 h-3 text-primary" />
                                )}
                              </div>
                              <span className="text-sm">{translateCruiseData(amenity)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="cabins" className="mt-6">
                <div className="space-y-4">
                  {cruise.cabinCategories.map((cabin: any) => (
                    <Card key={cabin.id} className={`cursor-pointer transition-colors ${
                      selectedCabin === cabin.id ? 'ring-2 ring-primary' : ''
                    }`} onClick={() => setSelectedCabin(cabin.id)} data-testid={`cabin-${cabin.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-lg" data-testid={`text-cabin-name-${cabin.id}`}>
                              {cabin.name}
                            </h4>
                            <p className="text-muted-foreground text-sm" data-testid={`text-cabin-description-${cabin.id}`}>
                              {translateCruiseData(cabin.description)}
                            </p>
                            <div className="flex items-center space-x-4 mt-2 text-sm">
                              <div className="flex items-center space-x-1">
                                <Users className="w-4 h-4" />
                                <span>{t('detail.up-to', 'Up to')} {cabin.maxOccupancy} {t('detail.guests', 'guests')}</span>
                              </div>
                              <div className="text-green-600">
                                {cabin.availableCabins} {t('detail.cabins-available', 'cabins available')}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold" data-testid={`text-cabin-price-${cabin.id}`}>
                              {formatCurrency(cabin.price)}
                            </div>
                            <div className="text-sm text-muted-foreground">{t('search.per-person', 'per person')}</div>
                          </div>
                        </div>
                        
                        {cabin.amenities && cabin.amenities.length > 0 && (
                          <div>
                            <h5 className="font-medium mb-2">{t('detail.cabin-amenities', 'Cabin Amenities')}</h5>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {cabin.amenities.map((amenity: string, index: number) => (
                                <div key={index} className="text-sm text-muted-foreground" data-testid={`cabin-amenity-${cabin.id}-${index}`}>
                                  • {translateCruiseData(amenity)}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>{t('detail.book-cruise', 'Book This Cruise')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <div>
                      <div className="font-medium">{t('detail.departure', 'Departure')}</div>
                      <div className="text-muted-foreground" data-testid="text-departure-date">
                        {new Date(cruise.departureDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Anchor className="w-4 h-4 text-primary" />
                    <div>
                      <div className="font-medium">{t('detail.return', 'Return')}</div>
                      <div className="text-muted-foreground" data-testid="text-return-date">
                        {new Date(cruise.returnDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-sm">
                  <MapPin className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-medium">{t('detail.departure-port', 'Departure Port')}</div>
                    <div className="text-muted-foreground" data-testid="text-departure-port">
                      {translateCruiseData(cruise.departurePort)}
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-semibold">{t('detail.from', 'From')}</span>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary" data-testid="text-base-price">
                        {formatCurrency(cruise.basePrice)}
                      </div>
                      <div className="text-sm text-muted-foreground">{t('search.per-person', 'per person')}</div>
                      {cruise.isSpecialOffer && cruise.discountPercentage > 0 && (
                        <Badge className="bg-red-600 hover:bg-red-700 text-xs mt-1" data-testid="badge-discount">
                          {cruise.discountPercentage}% OFF
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {isAuthenticated ? (
                  <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full" data-testid="button-book-now">
                        {t('detail.book-now', 'Book Now')}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{t('detail.book-cruise', 'Book Your Cruise')}</DialogTitle>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        {/* Payment Method Selection */}
                        <div>
                          <Label className="text-sm font-medium">{t('detail.payment-method', 'Payment Method')}</Label>
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <Button 
                              variant={selectedPaymentMethod === 'stripe' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setSelectedPaymentMethod('stripe')}
                              className="flex items-center gap-2"
                              data-testid="button-payment-stripe"
                            >
                              <span>💳</span>
                              <span>Card/Stripe</span>
                            </Button>
                            <Button 
                              variant={selectedPaymentMethod === 'crypto' ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setSelectedPaymentMethod('crypto')}
                              className="flex items-center gap-2"
                              data-testid="button-payment-crypto"
                            >
                              <span>₿</span>
                              <span>Crypto</span>
                            </Button>
                          </div>
                        </div>

                        {/* Crypto Selection */}
                        {selectedPaymentMethod === 'crypto' && (
                          <div>
                            <Label htmlFor="crypto-select" className="text-sm font-medium">
                              {t('detail.select-crypto', 'Select Cryptocurrency')}
                            </Label>
                            <Select value={selectedCrypto} onValueChange={setSelectedCrypto}>
                              <SelectTrigger data-testid="select-crypto-type">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="BTC" data-testid="option-crypto-BTC">₿ Bitcoin (BTC)</SelectItem>
                                <SelectItem value="USDC" data-testid="option-crypto-USDC">💵 USD Coin (USDC)</SelectItem>
                                <SelectItem value="USDT" data-testid="option-crypto-USDT">💵 Tether (USDT)</SelectItem>
                                <SelectItem value="DAI" data-testid="option-crypto-DAI">💵 DAI (DAI)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div>
                          <Label htmlFor="cabin-select" className="text-sm font-medium">
                            {t('detail.select-cabin', 'Select Cabin Category')}
                          </Label>
                          <Select value={selectedCabin} onValueChange={setSelectedCabin}>
                            <SelectTrigger data-testid="select-booking-cabin">
                              <SelectValue placeholder={t('detail.choose-cabin', 'Choose a cabin category')} />
                            </SelectTrigger>
                            <SelectContent>
                              {cruise.cabinCategories.map((cabin: any) => (
                                <SelectItem key={cabin.id} value={cabin.id} data-testid={`option-booking-cabin-${cabin.id}`}>
                                  {cabin.name} - {formatCurrency(cabin.price)} per person
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="adults" className="text-sm font-medium">{t('detail.adults', 'Adults')}</Label>
                            <Input
                              id="adults"
                              type="number"
                              min="1"
                              value={bookingData.adults}
                              onChange={(e) => setBookingData(prev => ({ 
                                ...prev, 
                                adults: parseInt(e.target.value) 
                              }))}
                              data-testid="input-booking-adults"
                            />
                          </div>
                          <div>
                            <Label htmlFor="children" className="text-sm font-medium">{t('detail.children', 'Children')}</Label>
                            <Input
                              id="children"
                              type="number"
                              min="0"
                              value={bookingData.children}
                              onChange={(e) => setBookingData(prev => ({ 
                                ...prev, 
                                children: parseInt(e.target.value) 
                              }))}
                              data-testid="input-booking-children"
                            />
                          </div>
                          <div>
                            <Label htmlFor="infants" className="text-sm font-medium">{t('detail.infants', 'Infants')}</Label>
                            <Input
                              id="infants"
                              type="number"
                              min="0"
                              value={bookingData.infants}
                              onChange={(e) => setBookingData(prev => ({ 
                                ...prev, 
                                infants: parseInt(e.target.value) 
                              }))}
                              data-testid="input-booking-infants"
                            />
                          </div>
                        </div>

                        {selectedCabin && (
                          <div className="border-t pt-4">
                            <div className="flex justify-between items-center">
                              <span className="font-medium">{t('detail.total-price', 'Total Price:')}</span>
                              <span className="text-xl font-bold" data-testid="text-booking-total">
                                {formatCurrency(((parseFloat(cruise.cabinCategories.find((c: any) => c.id === selectedCabin)?.price || '0') * bookingData.adults) + 
                                   (parseFloat(cruise.cabinCategories.find((c: any) => c.id === selectedCabin)?.price || '0') * 0.7 * bookingData.children)).toFixed(2))}
                              </span>
                            </div>
                          </div>
                        )}

                        <Button 
                          onClick={handleBooking} 
                          disabled={!selectedCabin || bookingMutation.isPending}
                          className="w-full"
                          data-testid="button-confirm-booking"
                        >
                          {bookingMutation.isPending ? t('detail.booking', 'Booking...') : t('detail.confirm-booking', 'Confirm Booking')}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <Button asChild className="w-full" data-testid="button-login-to-book">
                    <a href="/api/login">{t('detail.login-to-book', 'Login to Book')}</a>
                  </Button>
                )}

                <div className="text-xs text-muted-foreground text-center">
                  <p>{t('detail.prices-per-person', 'Prices are per person and subject to availability')}</p>
                  <p>{t('detail.taxes-fees', 'Taxes and fees may apply')}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
