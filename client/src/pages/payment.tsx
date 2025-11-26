import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useI18n } from "@/hooks/useI18n";
import { useCruiseTranslations } from "@/hooks/useCruiseTranslations";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { ArrowLeft, CreditCard, Shield, Zap, Smartphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const creditCardSchema = z.object({
  cardholderName: z.string().min(2, "Name is required"),
  cardNumber: z.string().regex(/^\d{16}$/, "Card number must be 16 digits"),
  expiryDate: z.string().regex(/^\d{2}\/\d{2}$/, "Format: MM/YY"),
  cvv: z.string().regex(/^\d{3,4}$/, "CVV must be 3-4 digits"),
});

const gcashSchema = z.object({
  gcashNumber: z.string().regex(/^\d{10,11}$/, "GCash number must be 10-11 digits"),
  gcashName: z.string().min(2, "Name is required"),
});

type CreditCardFormData = z.infer<typeof creditCardSchema>;
type GCashFormData = z.infer<typeof gcashSchema>;

interface BookingDetail {
  id: string;
  totalPrice: string;
  cruise?: {
    name: string;
    cruiseLine: string;
    shipName: string;
  };
  status: string;
}

export default function PaymentPage() {
  const [location, setLocation] = useLocation();
  const [paymentMethod, setPaymentMethod] = useState<'creditcard' | 'gcash'>('creditcard');
  const { formatCurrency, currentCurrency } = useI18n();
  const { translateCruiseData, translateUI } = useCruiseTranslations();
  const { toast } = useToast();

  // Get booking ID from URL query
  const bookingId = new URLSearchParams(location.split('?')[1]).get('bookingId');

  const creditCardForm = useForm<CreditCardFormData>({
    resolver: zodResolver(creditCardSchema),
    defaultValues: {
      cardholderName: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
    }
  });

  const gcashForm = useForm<GCashFormData>({
    resolver: zodResolver(gcashSchema),
    defaultValues: {
      gcashNumber: "",
      gcashName: "",
    }
  });

  // Fetch booking details
  const { data: booking, isLoading } = useQuery({
    queryKey: ["/api/bookings", bookingId],
    queryFn: async () => {
      const res = await fetch(`/api/bookings?id=${bookingId}`);
      const bookings = await res.json();
      return bookings.find((b: BookingDetail) => b.id === bookingId);
    },
    enabled: !!bookingId,
  });

  const onSubmitCreditCard = async (data: CreditCardFormData) => {
    try {
      const response = await fetch("/api/process-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          paymentMethod: 'creditcard',
          ...data,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Payment processed successfully!",
        });
        setTimeout(() => setLocation("/bookings"), 2000);
      } else {
        toast({
          title: "Error",
          description: "Payment failed. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onSubmitGCash = async (data: GCashFormData) => {
    try {
      const response = await fetch("/api/process-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          paymentMethod: 'gcash',
          ...data,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "GCash payment processed successfully!",
        });
        setTimeout(() => setLocation("/bookings"), 2000);
      } else {
        toast({
          title: "Error",
          description: "GCash payment failed. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{translateUI('로딩 중...', 'Loading...')}</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground text-lg">예약을 찾을 수 없습니다.</p>
              <Button onClick={() => setLocation("/bookings")} className="mt-4">
                예약으로 돌아가기
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => setLocation("/bookings")}
            className="mb-4"
            data-testid="button-back-payment"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {translateUI('돌아가기', 'Back')}
          </Button>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <CreditCard className="w-8 h-8" />
            {translateUI('결제', 'Payment')}
          </h1>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{translateUI('결제 정보', 'Payment Information')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Payment Method Selection */}
                <div className="flex gap-4 border-b pb-4">
                  <button
                    onClick={() => setPaymentMethod('creditcard')}
                    className={`flex-1 p-3 rounded-lg border-2 transition-all flex items-center gap-2 justify-center ${
                      paymentMethod === 'creditcard'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                    }`}
                    data-testid="button-payment-method-creditcard"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span className="font-medium">{translateUI('신용카드', 'Credit Card')}</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('gcash')}
                    className={`flex-1 p-3 rounded-lg border-2 transition-all flex items-center gap-2 justify-center ${
                      paymentMethod === 'gcash'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                    }`}
                    data-testid="button-payment-method-gcash"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span className="font-medium">GCash</span>
                  </button>
                </div>

                {/* Credit Card Form */}
                {paymentMethod === 'creditcard' && (
                <Form {...creditCardForm}>
                  <form onSubmit={creditCardForm.handleSubmit(onSubmitCreditCard)} className="space-y-6">
                      {/* Cardholder Name */}
                      <FormField
                        control={creditCardForm.control}
                        name="cardholderName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{translateUI('카드 소유자명', 'Cardholder Name')}</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" {...field} data-testid="input-cardholder-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Card Number */}
                      <FormField
                        control={creditCardForm.control}
                        name="cardNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{translateUI('카드 번호', 'Card Number')}</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="1234 5678 9012 3456" 
                                maxLength={16}
                                {...field} 
                                data-testid="input-card-number"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Expiry & CVV */}
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={creditCardForm.control}
                          name="expiryDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{translateUI('만료일', 'Expiry Date')}</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="MM/YY" 
                                  maxLength={5}
                                  {...field} 
                                  data-testid="input-expiry-date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={creditCardForm.control}
                          name="cvv"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>CVV</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="123" 
                                  maxLength={4}
                                  type="password"
                                  {...field} 
                                  data-testid="input-cvv"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Security Features */}
                      <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg flex items-start gap-3">
                        <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-semibold text-blue-900 dark:text-blue-100">
                            {translateUI('안전한 거래', 'Secure Transaction')}
                          </p>
                          <p className="text-blue-800 dark:text-blue-200 mt-1">
                            {translateUI('모든 결제 정보는 암호화되어 전송됩니다', 'Your payment information is encrypted and secure')}
                          </p>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={creditCardForm.formState.isSubmitting}
                        data-testid="button-pay"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        {creditCardForm.formState.isSubmitting 
                          ? translateUI('처리 중...', 'Processing...')
                          : translateUI('결제하기', 'Pay Now')}
                      </Button>
                    </form>
                  </Form>
                )}

                {paymentMethod === 'gcash' && (
                  <Form {...gcashForm}>
                    <form onSubmit={gcashForm.handleSubmit(onSubmitGCash)} className="space-y-6">
                        {/* GCash Name */}
                      <FormField
                        control={gcashForm.control}
                        name="gcashName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{translateUI('이름', 'Full Name')}</FormLabel>
                            <FormControl>
                              <Input placeholder="Juan Dela Cruz" {...field} data-testid="input-gcash-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* GCash Number */}
                      <FormField
                        control={gcashForm.control}
                        name="gcashNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>GCash {translateUI('번호', 'Number')}</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="09171234567" 
                                maxLength={11}
                                {...field} 
                                data-testid="input-gcash-number"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Security Features */}
                      <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg flex items-start gap-3">
                        <Shield className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-semibold text-green-900 dark:text-green-100">
                            {translateUI('GCash 안전 결제', 'Secure GCash Payment')}
                          </p>
                          <p className="text-green-800 dark:text-green-200 mt-1">
                            {translateUI('GCash 앱에서 결제를 확인해주세요', 'Please confirm the payment in your GCash app')}
                          </p>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={gcashForm.formState.isSubmitting}
                        data-testid="button-pay-gcash"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        {gcashForm.formState.isSubmitting 
                          ? translateUI('처리 중...', 'Processing...')
                          : 'GCash로 결제하기'}
                      </Button>
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">{translateUI('주문 요약', 'Order Summary')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cruise Info */}
                <div className="space-y-2 pb-4 border-b">
                  <p className="text-sm font-semibold text-muted-foreground">
                    {translateUI('크루즈', 'Cruise')}
                  </p>
                  <p className="font-semibold text-sm">
                    {translateCruiseData(booking.cruise?.name)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {translateCruiseData(booking.cruise?.cruiseLine)}
                  </p>
                </div>

                {/* Ship Info */}
                <div className="space-y-1 pb-4 border-b">
                  <p className="text-sm text-muted-foreground">
                    {translateUI('배', 'Ship')}
                  </p>
                  <p className="font-semibold text-sm">
                    {translateCruiseData(booking.cruise?.shipName)}
                  </p>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {translateUI('기본 요금', 'Base Price')}
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(booking.totalPrice, currentCurrency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {translateUI('수수료', 'Processing Fee')}
                    </span>
                    <span className="font-semibold">
                      {formatCurrency("0", currentCurrency)}
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="bg-primary/10 p-4 rounded-lg border-t pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{translateUI('합계', 'Total')}</span>
                    <span className="text-2xl font-bold text-primary">
                      {formatCurrency(booking.totalPrice, currentCurrency)}
                    </span>
                  </div>
                </div>

                {/* Status */}
                <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-xs text-yellow-800 dark:text-yellow-200">
                    {translateUI('결제 후 즉시 확정됩니다', 'Your booking will be confirmed immediately after payment')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
