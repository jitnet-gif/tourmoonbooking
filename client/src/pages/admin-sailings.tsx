import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/useAdmin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Anchor } from "lucide-react";
import { format } from "date-fns";

export default function AdminSailings() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAdmin, isLoading } = useAdmin();

  const { data: sailings = [] } = useQuery({
    queryKey: ["/api/admin/sailings"],
    enabled: !!isAdmin,
  });

  if (isLoading) {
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
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/admin")}
              className="gap-2"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4" />
              돌아가기
            </Button>
            <div className="flex items-center gap-2">
              <Anchor className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold">출항 일정 관리</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sailings.map((sailing: any) => (
            <Card key={sailing.id} data-testid={`sailing-card-${sailing.id}`}>
              <CardHeader>
                <CardTitle className="text-lg">출항</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {sailing.departureDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">출발일</p>
                    <p className="font-semibold">
                      {format(new Date(sailing.departureDate), "yyyy-MM-dd")}
                    </p>
                  </div>
                )}
                {sailing.returnDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">귀항일</p>
                    <p className="font-semibold">
                      {format(new Date(sailing.returnDate), "yyyy-MM-dd")}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">기본요금</p>
                  <p className="font-semibold">{sailing.currency} {sailing.basePrice}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">예약 가능석</p>
                  <p className="font-semibold">{sailing.availableSlots}개</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {sailings.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Anchor className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">등록된 출항이 없습니다.</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
