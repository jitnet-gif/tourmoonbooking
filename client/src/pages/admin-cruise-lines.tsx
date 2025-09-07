import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/useAdmin";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  Ship,
  Save,
  X
} from "lucide-react";
import type { CruiseLine } from "@shared/schema";

interface CruiseLineFormData {
  name: string;
  code: string;
  logo: string;
  description: string;
}

export default function AdminCruiseLines() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isAdmin, isLoading } = useAdmin();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCruiseLine, setEditingCruiseLine] = useState<CruiseLine | null>(null);
  const [formData, setFormData] = useState<CruiseLineFormData>({
    name: "",
    code: "",
    logo: "",
    description: ""
  });

  // Fetch cruise lines
  const { data: cruiseLines, isLoading: loadingCruiseLines } = useQuery({
    queryKey: ["/api/admin/cruise-lines"],
    enabled: isAuthenticated && isAdmin,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CruiseLineFormData) => {
      await apiRequest("/api/admin/cruise-lines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cruise-lines"] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: "성공",
        description: "크루즈 라인이 생성되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "오류",
        description: "크루즈 라인 생성에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CruiseLineFormData }) => {
      await apiRequest(`/api/admin/cruise-lines/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cruise-lines"] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: "성공",
        description: "크루즈 라인이 업데이트되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "오류",
        description: "크루즈 라인 업데이트에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`/api/admin/cruise-lines/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cruise-lines"] });
      toast({
        title: "성공",
        description: "크루즈 라인이 삭제되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "오류",
        description: "크루즈 라인 삭제에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      logo: "",
      description: ""
    });
    setEditingCruiseLine(null);
  };

  const handleEdit = (cruiseLine: CruiseLine) => {
    setEditingCruiseLine(cruiseLine);
    setFormData({
      name: cruiseLine.name,
      code: cruiseLine.code,
      logo: cruiseLine.logo || "",
      description: cruiseLine.description || ""
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingCruiseLine) {
      updateMutation.mutate({ id: editingCruiseLine.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
    </div>;
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/admin")}
                data-testid="button-back-to-admin"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                어드민 대시보드
              </Button>
              <div className="flex items-center gap-3">
                <Ship className="w-6 h-6 text-primary" />
                <h1 className="text-2xl font-bold text-gray-900">
                  크루즈 라인 관리
                </h1>
              </div>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm} data-testid="button-add-cruise-line">
                  <Plus className="w-4 h-4 mr-2" />
                  새 크루즈 라인
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingCruiseLine ? "크루즈 라인 수정" : "새 크루즈 라인 추가"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">라인명</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="예: Royal Caribbean"
                      required
                      data-testid="input-cruise-line-name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="code">코드</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                      placeholder="예: RC"
                      required
                      data-testid="input-cruise-line-code"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="logo">로고 URL</Label>
                    <Input
                      id="logo"
                      value={formData.logo}
                      onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                      placeholder="https://example.com/logo.png"
                      data-testid="input-cruise-line-logo"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">설명</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="크루즈 라인에 대한 설명"
                      rows={3}
                      data-testid="input-cruise-line-description"
                    />
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <Button 
                      type="submit" 
                      className="flex-1"
                      disabled={createMutation.isPending || updateMutation.isPending}
                      data-testid="button-save-cruise-line"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {editingCruiseLine ? "업데이트" : "생성"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      data-testid="button-cancel-cruise-line"
                    >
                      <X className="w-4 h-4 mr-2" />
                      취소
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loadingCruiseLines ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">로딩 중...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.isArray(cruiseLines) && cruiseLines.map((cruiseLine: CruiseLine) => (
              <Card key={cruiseLine.id} data-testid={`cruise-line-card-${cruiseLine.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    {cruiseLine.logo && (
                      <img 
                        src={cruiseLine.logo} 
                        alt={cruiseLine.name}
                        className="w-8 h-8 object-contain"
                      />
                    )}
                    <div>
                      <div className="text-lg">{cruiseLine.name}</div>
                      <div className="text-sm text-muted-foreground font-normal">
                        코드: {cruiseLine.code}
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {cruiseLine.description && (
                    <p className="text-sm text-gray-600 mb-4">
                      {cruiseLine.description}
                    </p>
                  )}
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleEdit(cruiseLine)}
                      data-testid={`button-edit-cruise-line-${cruiseLine.id}`}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      수정
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => {
                        if (confirm(`${cruiseLine.name}을(를) 삭제하시겠습니까?`)) {
                          deleteMutation.mutate(cruiseLine.id);
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-cruise-line-${cruiseLine.id}`}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      삭제
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {Array.isArray(cruiseLines) && cruiseLines.length === 0 && (
          <div className="text-center py-12">
            <Ship className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              등록된 크루즈 라인이 없습니다
            </h3>
            <p className="text-gray-600 mb-4">
              새로운 크루즈 라인을 추가해보세요
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              첫 번째 크루즈 라인 추가
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}