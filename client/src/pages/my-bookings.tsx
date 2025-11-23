import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Anchor, Calendar, Users, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { useI18n } from "@/hooks/useI18n";
import { useCruiseTranslations } from "@/hooks/useCruiseTranslations";
import Header from "@/components/header";
import Footer from "@/components/footer";

interface Booking {
  id: string;
  cruiseId: string;
  sailingId: string;
  passengerId: string;
  totalPrice: string;
  status: string;
  createdAt: string;
  cruise?: {
    id: string;
    name: string;
    shipId: string;
    ship?: {
      id: string;
      name: string;
    };
  };
  sailing?: {
    id: string;
    departureDate: string;
    returnDate: string;
    basePrice: string;
  };
}

export default function MyBookings() {
  const [, setLocation] = useLocation();
  const { formatCurrency, t, currentLanguage, currentCurrency } = useI18n();
  const { translateCruiseData } = useCruiseTranslations();

  // Re-render when language or currency changes
  const dateFormatter = new Intl.DateTimeFormat(currentLanguage === 'zh-CN' ? 'zh-Hans' : currentLanguage === 'zh-TW' ? 'zh-Hant' : currentLanguage, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  const { data: bookings = [], isLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t('booking.loading', '로딩 중...')}</p>
        </div>
      </div>
    );
  }

  return (
    <div key={`${currentLanguage}-${currentCurrency}`} className="min-h-screen bg-background">
      <Header />
      {/* Header */}
      <header className="bg-white border-b sticky top-4 z-40">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => setLocation("/")}
                className="gap-2"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('booking.back', '홈으로')}
              </Button>
              <div className="flex items-center gap-2">
                <Anchor className="w-6 h-6 text-primary" />
                <h1 className="text-2xl font-bold">{t('nav.my-bookings', '내 예약')}</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {bookings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Anchor className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">{t('booking.no-bookings', '예약 내역이 없습니다.')}</p>
              <p className="text-sm text-muted-foreground mt-2">{t('booking.no-search', '크루즈를 검색하고 예약해보세요.')}</p>
              <Button
                onClick={() => setLocation("/search")}
                className="mt-4"
                data-testid="button-search-cruises"
              >
                {t('booking.search-button', '크루즈 검색하기')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`booking-card-${booking.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {translateCruiseData(booking.cruise?.name) || t('booking.no-bookings', '예약 정보')}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {t('booking.ship', '배')}: {translateCruiseData(booking.cruise?.ship?.name) || t('booking.pending', '미정')}
                      </p>
                    </div>
                    <Badge 
                      variant={booking.status === 'confirmed' ? 'default' : 'secondary'}
                      data-testid={`badge-status-${booking.id}`}
                    >
                      {booking.status === 'confirmed' ? t('booking.confirmed', '확정됨') : t('booking.pending', '대기중')}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Departure */}
                    <div className="flex gap-3">
                      <Calendar className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('booking.departure', '출발일')}</p>
                        <p className="font-semibold">
                          {booking.sailing?.departureDate
                            ? dateFormatter.format(new Date(booking.sailing.departureDate))
                            : t('booking.pending', '미정')}
                        </p>
                      </div>
                    </div>

                    {/* Return */}
                    <div className="flex gap-3">
                      <Anchor className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('booking.return', '귀항일')}</p>
                        <p className="font-semibold">
                          {booking.sailing?.returnDate
                            ? dateFormatter.format(new Date(booking.sailing.returnDate))
                            : t('booking.pending', '미정')}
                        </p>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex gap-3">
                      <DollarSign className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('search.price', '총 가격')}</p>
                        <p className="font-semibold text-lg">
                          {formatCurrency(booking.totalPrice, currentCurrency)}
                        </p>
                      </div>
                    </div>

                    {/* Booking ID */}
                    <div className="flex gap-3">
                      <Users className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('booking.reference', '예약 번호')}</p>
                        <p className="font-semibold font-mono text-sm">
                          {booking.id.substring(0, 8).toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Booking Date */}
                  <div className="pt-4 border-t text-xs text-muted-foreground">
                    {t('booking.reference', '예약')}일: {booking.createdAt ? dateFormatter.format(new Date(booking.createdAt)) : t('booking.pending', '미정')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
