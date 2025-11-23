import { useState, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/useAdmin";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCruiseSailingSchema } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Anchor, Wand2, Loader2 } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface Sailing {
  id: string;
  itineraryId: string;
  departureDate: string;
  returnDate: string;
  departurePortId: string;
  basePrice: string;
  currency: string;
  availableSlots: number;
  isSpecialOffer?: boolean;
  discountPercentage?: number;
  itinerary?: { name: string; shipId?: string };
  ship?: { id: string; name: string };
}

interface Itinerary {
  id: string;
  name: string;
  images?: string[];
}

export default function AdminSailingsEdit() {
  const { id: sailingId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAdmin, isLoading } = useAdmin();
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);

  // Fetch sailing details
  const { data: sailings = [] } = useQuery<Sailing[]>({
    queryKey: ["/api/admin/sailings"],
    enabled: !!isAdmin,
  });

  const sailing = useMemo(() => {
    return sailings.find((s) => s.id === sailingId);
  }, [sailings, sailingId]);

  // Generate images mutation
  const generateImagesMutation = useMutation({
    mutationFn: async () => {
      if (!sailing) return;
      const res = await apiRequest('POST', `/api/admin/itineraries/${sailing.itineraryId}/generate-images`, {
        cruiseName: sailing.itinerary?.name,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setGeneratedImages(data.images || []);
      toast({ 
        title: 'Success', 
        description: `${data.images?.length || 0}개의 이미지가 생성되었습니다! ${data.message || ''}` 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sailings"] });
    },
    onError: (error: any) => {
      toast({ 
        title: 'Error', 
        description: error?.message || 'Failed to generate images', 
        variant: 'destructive' 
      });
    }
  });

  // Form setup
  const form = useForm({
    resolver: zodResolver(insertCruiseSailingSchema.partial()),
    defaultValues: useMemo(() => {
      if (sailing) {
        return {
          itineraryId: sailing.itineraryId,
          departureDate: sailing.departureDate?.split('T')[0],
          returnDate: sailing.returnDate?.split('T')[0],
          departurePortId: sailing.departurePortId,
          basePrice: sailing.basePrice,
          currency: sailing.currency,
          availableSlots: sailing.availableSlots?.toString(),
          isSpecialOffer: sailing.isSpecialOffer || false,
          discountPercentage: sailing.discountPercentage?.toString() || '',
        };
      }
      return {
        itineraryId: '',
        departureDate: '',
        returnDate: '',
        departurePortId: '',
        basePrice: '',
        currency: 'USD',
        availableSlots: '',
        isSpecialOffer: false,
        discountPercentage: '',
      };
    }, [sailing]),
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/admin/sailings/${sailingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update sailing');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sailings"] });
      toast({ description: "크루즈 상품 및 일정이 수정되었습니다." });
      setLocation("/admin/sailings");
    },
    onError: () => {
      toast({ description: "수정 실패", variant: "destructive" });
    }
  });

  if (isLoading || !sailing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/admin/sailings")}
              className="gap-2"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4" />
              돌아가기
            </Button>
            <div className="flex items-center gap-2">
              <Anchor className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold">크루즈 상품 및 일정 수정</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{sailing.itinerary?.name}</CardTitle>
            {sailing.ship && (
              <p className="text-sm text-muted-foreground mt-2">선박: {sailing.ship.name}</p>
            )}
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-6">
                <FormField
                  control={form.control}
                  name="departureDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>출발일</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-departure-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="returnDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>귀항일</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-return-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="basePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>기본요금</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-price" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>통화</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-currency" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="availableSlots"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>예약 가능석</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} data-testid="input-available-slots" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="discountPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>할인율(%)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} data-testid="input-discount" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      className="flex-1"
                      onClick={() => generateImagesMutation.mutate()}
                      disabled={generateImagesMutation.isPending || !sailing}
                      data-testid="button-generate-images"
                    >
                      {generateImagesMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          이미지 생성 중...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4 mr-2" />
                          AI로 이미지 생성 (3개)
                        </>
                      )}
                    </Button>
                  </div>

                  {sailing?.itinerary && (
                    <div className="grid grid-cols-3 gap-2">
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="aspect-video bg-muted rounded overflow-hidden border-2 border-dashed border-muted-foreground/30 relative"
                          data-testid={`image-preview-${idx}`}
                        >
                          {generatedImages[idx] ? (
                            <img 
                              src={generatedImages[idx]} 
                              alt={`Generated image ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                              {generateImagesMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                `이미지 ${idx + 1}`
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={updateMutation.isPending}
                      data-testid="button-submit"
                    >
                      {updateMutation.isPending ? "수정 중..." : "저장"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setLocation("/admin/sailings")}
                      data-testid="button-cancel"
                    >
                      취소
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
