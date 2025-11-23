import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/useAdmin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Ship, Upload, X, Loader2 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";

interface Ship {
  id: string;
  name: string;
  capacity?: number;
  yearBuilt?: number;
  description?: string;
  images?: string[];
}

export default function AdminShips() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAdmin, isLoading } = useAdmin();
  const [expandedShipId, setExpandedShipId] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const { data: ships = [] } = useQuery<Ship[]>({
    queryKey: ["/api/admin/ships"],
    enabled: !!isAdmin,
  });

  const uploadImageMutation = useMutation({
    mutationFn: async ({ shipId, file }: { shipId: string; file: File }) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`/api/admin/ships/${shipId}/upload-image`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ships"] });
      toast({ description: "사진이 업로드되었습니다." });
      setUploading(null);
    },
    onError: () => {
      toast({ 
        description: "사진 업로드에 실패했습니다.",
        variant: "destructive"
      });
      setUploading(null);
    }
  });

  const deleteImageMutation = useMutation({
    mutationFn: async ({ shipId, imageUrl }: { shipId: string; imageUrl: string }) => {
      const response = await fetch(`/api/admin/ships/${shipId}/delete-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      });
      if (!response.ok) throw new Error('Delete failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ships"] });
      toast({ description: "사진이 삭제되었습니다." });
    },
    onError: () => {
      toast({ 
        description: "사진 삭제에 실패했습니다.",
        variant: "destructive"
      });
    }
  });

  const handleImageUpload = async (shipId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(shipId);
    uploadImageMutation.mutate({ shipId, file });
  };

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
              <Ship className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold">선박 관리</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ships.map((ship: Ship) => (
            <Card 
              key={ship.id} 
              data-testid={`ship-card-${ship.id}`}
              className="overflow-hidden"
            >
              {/* Ship Images */}
              {ship.images && ship.images.length > 0 && (
                <div className="w-full h-40 bg-gray-100 overflow-hidden">
                  <img
                    src={ship.images[0]}
                    alt={ship.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg flex-1">{ship.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedShipId(expandedShipId === ship.id ? null : ship.id)}
                    data-testid={`button-expand-ship-${ship.id}`}
                  >
                    {expandedShipId === ship.id ? "닫기" : "편집"}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">수용 인원</p>
                  <p className="font-semibold">{ship.capacity || "-"}명</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">건조년도</p>
                  <p className="font-semibold">{ship.yearBuilt || "-"}년</p>
                </div>
                {ship.description && (
                  <div>
                    <p className="text-sm text-muted-foreground">설명</p>
                    <p className="text-sm line-clamp-2">{ship.description}</p>
                  </div>
                )}

                {/* Expanded content - Image management */}
                {expandedShipId === ship.id && (
                  <div className="border-t pt-3 space-y-3">
                    {/* Image Upload */}
                    <div>
                      <p className="text-sm font-medium mb-2">선박 사진</p>
                      <div className="flex items-center gap-2">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(ship.id, e)}
                          disabled={uploading === ship.id}
                          data-testid={`input-image-upload-${ship.id}`}
                          className="text-xs"
                        />
                        {uploading === ship.id && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                      </div>
                    </div>

                    {/* Uploaded Images */}
                    {ship.images && ship.images.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {ship.images.map((image: string, idx: number) => (
                          <div 
                            key={idx}
                            className="relative group"
                            data-testid={`image-thumbnail-${ship.id}-${idx}`}
                          >
                            <img
                              src={image}
                              alt={`${ship.name} ${idx + 1}`}
                              className="w-full h-20 object-cover rounded"
                            />
                            <Button
                              variant="destructive"
                              size="sm"
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                              onClick={() => deleteImageMutation.mutate({ shipId: ship.id, imageUrl: image })}
                              data-testid={`button-delete-image-${ship.id}-${idx}`}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    {(!ship.images || ship.images.length === 0) && (
                      <p className="text-xs text-muted-foreground">등록된 사진이 없습니다.</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        
        {ships.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Ship className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">등록된 선박이 없습니다.</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
