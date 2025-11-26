import { useState } from "react";
import { useLocation } from "wouter";
import { useAdmin } from "@/hooks/useAdmin";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Save,
  Download,
  HelpCircle
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import PptxGenJS from "pptxgenjs";

interface ExtractedPort {
  day: number;
  portName: string;
  arrival: string;
  departure: string;
}

interface ExtractedCruiseData {
  cruiseName: string;
  cruiseLine: string;
  shipName: string;
  region: string;
  departurePort: string;
  arrivalPort: string;
  startDate: string;
  endDate: string;
  nights: number;
  cruiseType: 'Ocean' | 'River';
  ports: ExtractedPort[];
  basePrice: number;
  currency: string;
  description?: string;
  highlights?: string[];
  inclusions?: string[];
}

export default function AdminCruiseImport() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAdmin, isLoading: authLoading } = useAdmin();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedCruiseData | null>(null);
  const [editedData, setEditedData] = useState<ExtractedCruiseData | null>(null);

  // File upload and extraction mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch("/api/admin/cruise/import", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }
      
      const result = await response.json();
      return result.data;
    },
    onSuccess: (data) => {
      setExtractedData(data);
      setEditedData(data);
      toast({
        title: "파일 처리 완료",
        description: "크루즈 정보가 성공적으로 추출되었습니다. 내용을 확인하고 수정해주세요.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "파일 처리 실패",
        description: error.message || "파일 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.toLowerCase();
      if (ext.endsWith('.pdf') || ext.endsWith('.pptx') || ext.endsWith('.xlsx') || ext.endsWith('.xls')) {
        setSelectedFile(file);
        setExtractedData(null);
        setEditedData(null);
      } else {
        toast({
          title: "지원하지 않는 파일 형식",
          description: "PDF, PPTX 또는 Excel 파일만 업로드할 수 있습니다.",
          variant: "destructive",
        });
      }
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const handleFieldChange = (field: keyof ExtractedCruiseData, value: any) => {
    if (editedData) {
      setEditedData({
        ...editedData,
        [field]: value,
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/admin")}
              data-testid="button-back-to-admin"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              어드민 대시보드
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                크루즈 자동 등록
              </h1>
              <p className="text-sm text-gray-500">
                PDF/PPTX 파일에서 크루즈 정보 자동 추출
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Help Section */}
        <div className="mb-6 flex items-center justify-between gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div>
            <p className="text-sm font-medium text-blue-900">
              📋 파일 양식을 모르신다면 샘플을 다운로드하세요!
            </p>
            <p className="text-xs text-blue-700 mt-1">
              Excel 또는 PPT 파일 양식을 확인하고 샘플 파일을 다운로드할 수 있습니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  파일 양식 안내
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 max-h-96 overflow-y-auto">
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-sm mb-2">📊 Excel 파일 양식</h3>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p>필수 컬럼:</p>
                      <ul className="list-disc list-inside text-xs">
                        <li>Cruise Name: 크루즈 상품명</li>
                        <li>Cruise Line: 선사명 (영문)</li>
                        <li>Ship Name: 선박 이름</li>
                        <li>Cruise Type: Ocean/River</li>
                        <li>Region: 운항 지역</li>
                        <li>Duration (nights): 박수</li>
                        <li>Departure/Arrival Port: 출발/도착 항구</li>
                        <li>Departure/Return Date: 출발/귀항일 (YYYY-MM-DD)</li>
                        <li>Base Price: 기본 가격</li>
                        <li>Currency: 통화 (USD, EUR, KRW 등)</li>
                      </ul>
                    </div>
                  </div>
                  <div className="border-t pt-3">
                    <h3 className="font-semibold text-sm mb-2">📽️ PowerPoint 파일 양식</h3>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p>슬라이드 구성:</p>
                      <ul className="list-disc list-inside text-xs">
                        <li>1️⃣ 제목 슬라이드</li>
                        <li>2️⃣ 기본 정보 (크루즈명, 선사, 배, 지역 등)</li>
                        <li>3️⃣ 항로 및 기항지</li>
                        <li>4️⃣ 가격 정보</li>
                        <li>5️⃣ 상품 설명 (선택)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <Button 
              variant="outline" 
              size="sm"
              onClick={async () => {
                try {
                  const response = await fetch("/api/admin/cruise/sample/excel");
                  if (!response.ok) throw new Error("Download failed");
                  
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'cruise_sample_template.xlsx';
                  document.body.appendChild(a);
                  a.click();
                  window.URL.revokeObjectURL(url);
                  document.body.removeChild(a);
                } catch (error) {
                  console.error("Download error:", error);
                }
              }}
              data-testid="button-download-excel-sample"
            >
              <Download className="w-4 h-4 mr-2" />
              Excel 샘플
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={async () => {
                try {
                  const response = await fetch("/api/admin/cruise/sample/ppt");
                  if (!response.ok) throw new Error("Download failed");
                  
                  const data = await response.json();
                  const pres = new PptxGenJS();
                  
                  // Title slide
                  const slide1 = pres.addSlide();
                  slide1.background = { color: '1F4E78' };
                  slide1.addText(data.template.title, { x: 0.5, y: 2, w: 9, h: 1, fontSize: 54, bold: true, color: 'FFFFFF' });
                  slide1.addText(data.template.subtitle, { x: 0.5, y: 3.2, w: 9, h: 0.5, fontSize: 24, color: 'E0E0E0' });
                  
                  // Template slides
                  data.template.slides.forEach((slideData: any) => {
                    const slide = pres.addSlide();
                    slide.background = { color: 'FFFFFF' };
                    slide.addText(slideData.title, { x: 0.5, y: 0.5, w: 9, h: 0.5, fontSize: 32, bold: true, color: '1F4E78' });
                    
                    if (slideData.type === 'table' && slideData.data) {
                      slide.addTable(slideData.data, { x: 0.5, y: 1.2, w: 9, h: 2.8, border: { pt: 1, color: '1F4E78' }, rowH: 0.35 });
                    }
                  });
                  
                  // Generate blob and download
                  const blob = await (pres as any).write({ outputType: 'blob' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'cruise_sample_template.pptx';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                } catch (error) {
                  console.error("Download error:", error);
                }
              }}
              data-testid="button-download-ppt-sample"
            >
              <Download className="w-4 h-4 mr-2" />
              PowerPoint 샘플
            </Button>
          </div>
        </div>

        {/* Existing Data Download Section */}
        <div className="mb-6 flex items-center justify-between gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div>
            <p className="text-sm font-medium text-green-900">
              📥 기존 크루즈 데이터 다운로드
            </p>
            <p className="text-xs text-green-700 mt-1">
              데이터베이스에 저장된 크루즈 상품을 Excel 또는 PowerPoint 형식으로 내려받을 수 있습니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={async () => {
                try {
                  const response = await fetch("/api/admin/cruise/export/excel");
                  if (!response.ok) throw new Error("Download failed");
                  
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'cruises_export.xlsx';
                  document.body.appendChild(a);
                  a.click();
                  window.URL.revokeObjectURL(url);
                  document.body.removeChild(a);
                } catch (error) {
                  console.error("Download error:", error);
                }
              }}
              data-testid="button-download-excel-export"
            >
              <Download className="w-4 h-4 mr-2" />
              Excel 다운로드
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={async () => {
                try {
                  const response = await fetch("/api/admin/cruise/export/ppt");
                  if (!response.ok) throw new Error("Download failed");
                  
                  const data = await response.json();
                  const pres = new PptxGenJS();
                  
                  // Title slide
                  const slide1 = pres.addSlide();
                  slide1.background = { color: '1F4E78' };
                  slide1.addText('크루즈 상품 목록', { x: 0.5, y: 2, w: 9, h: 1, fontSize: 54, bold: true, color: 'FFFFFF' });
                  slide1.addText(`총 ${data.totalCount}개 상품`, { x: 0.5, y: 3.2, w: 9, h: 0.5, fontSize: 24, color: 'E0E0E0' });
                  
                  // Cruise slides
                  data.cruises.forEach((cruise: any, idx: number) => {
                    const slide = pres.addSlide();
                    slide.background = { color: 'FFFFFF' };
                    slide.addText(`${idx + 1}. ${cruise.name}`, { x: 0.5, y: 0.4, w: 9, h: 0.6, fontSize: 28, bold: true, color: '1F4E78' });
                    
                    const cruiseInfo = [
                      ['항목', '내용'],
                      ['선사', cruise.cruiseLine || '-'],
                      ['선박명', cruise.shipName || '-'],
                      ['지역', cruise.region || '-'],
                      ['박수', `${cruise.duration} nights`],
                      ['출발일', cruise.departureDate || '-'],
                      ['귀항일', cruise.returnDate || '-'],
                      ['기본가', `${cruise.currency} ${cruise.basePrice}`],
                    ];
                    slide.addTable(cruiseInfo, { x: 0.5, y: 1.2, w: 9, h: 2.8, border: { pt: 1, color: '1F4E78' }, rowH: 0.4 });
                  });
                  
                  // Generate blob and download
                  const blob = await (pres as any).write({ outputType: 'blob' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'cruises_export.pptx';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                } catch (error) {
                  console.error("Download error:", error);
                }
              }}
              data-testid="button-download-ppt-export"
            >
              <Download className="w-4 h-4 mr-2" />
              PowerPoint 다운로드
            </Button>
          </div>
        </div>

        {/* Step 1: File Upload */}
        {!extractedData && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                파일 업로드
              </CardTitle>
              <CardDescription>
                크루즈 안내 PDF, PPTX 또는 Excel 파일을 업로드하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Input
                  type="file"
                  accept=".pdf,.pptx,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                  data-testid="input-file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <FileText className="w-12 h-12 text-gray-400" />
                  <div className="text-sm text-gray-600">
                    클릭하여 파일 선택 또는 드래그 앤 드롭
                  </div>
                  <div className="text-xs text-gray-400">
                    PDF, PPTX, Excel (최대 50MB)
                  </div>
                </label>
              </div>

              {selectedFile && (
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="font-medium text-sm">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleUpload}
                    disabled={uploadMutation.isPending}
                    data-testid="button-process-file"
                  >
                    {uploadMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        처리 중...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        파일 처리
                      </>
                    )}
                  </Button>
                </div>
              )}

              {uploadMutation.isPending && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 text-yellow-600 animate-spin" />
                    <div>
                      <p className="font-medium text-sm text-yellow-800">
                        AI가 파일을 분석하고 있습니다...
                      </p>
                      <p className="text-xs text-yellow-600">
                        파일 크기에 따라 최대 1분 정도 소요될 수 있습니다.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: Review and Edit */}
        {editedData && (
          <div className="space-y-6">
            {/* Success Message */}
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-sm text-green-800">
                    크루즈 정보가 추출되었습니다
                  </p>
                  <p className="text-xs text-green-600">
                    아래 정보를 검토하고 수정한 후 저장하세요
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>기본 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cruise-name">크루즈 이름 *</Label>
                    <Input
                      id="cruise-name"
                      value={editedData.cruiseName}
                      onChange={(e) => handleFieldChange('cruiseName', e.target.value)}
                      data-testid="input-cruise-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cruise-line">크루즈 라인 *</Label>
                    <Input
                      id="cruise-line"
                      value={editedData.cruiseLine}
                      onChange={(e) => handleFieldChange('cruiseLine', e.target.value)}
                      data-testid="input-cruise-line"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ship-name">선박 이름 *</Label>
                    <Input
                      id="ship-name"
                      value={editedData.shipName}
                      onChange={(e) => handleFieldChange('shipName', e.target.value)}
                      data-testid="input-ship-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cruise-type">크루즈 타입 *</Label>
                    <Select
                      value={editedData.cruiseType}
                      onValueChange={(value) => handleFieldChange('cruiseType', value)}
                    >
                      <SelectTrigger data-testid="select-cruise-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Ocean">Ocean</SelectItem>
                        <SelectItem value="River">River</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="region">지역 *</Label>
                    <Input
                      id="region"
                      value={editedData.region}
                      onChange={(e) => handleFieldChange('region', e.target.value)}
                      data-testid="input-region"
                    />
                  </div>
                  <div>
                    <Label htmlFor="nights">박수 *</Label>
                    <Input
                      id="nights"
                      type="number"
                      value={editedData.nights}
                      onChange={(e) => handleFieldChange('nights', parseInt(e.target.value))}
                      data-testid="input-nights"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">설명</Label>
                  <Textarea
                    id="description"
                    value={editedData.description || ''}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    rows={3}
                    data-testid="textarea-description"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Dates and Ports */}
            <Card>
              <CardHeader>
                <CardTitle>일정 및 항구</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start-date">출발일 *</Label>
                    <Input
                      id="start-date"
                      type="date"
                      value={editedData.startDate}
                      onChange={(e) => handleFieldChange('startDate', e.target.value)}
                      data-testid="input-start-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="end-date">도착일 *</Label>
                    <Input
                      id="end-date"
                      type="date"
                      value={editedData.endDate}
                      onChange={(e) => handleFieldChange('endDate', e.target.value)}
                      data-testid="input-end-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="departure-port">출발 항구 *</Label>
                    <Input
                      id="departure-port"
                      value={editedData.departurePort}
                      onChange={(e) => handleFieldChange('departurePort', e.target.value)}
                      data-testid="input-departure-port"
                    />
                  </div>
                  <div>
                    <Label htmlFor="arrival-port">도착 항구 *</Label>
                    <Input
                      id="arrival-port"
                      value={editedData.arrivalPort}
                      onChange={(e) => handleFieldChange('arrivalPort', e.target.value)}
                      data-testid="input-arrival-port"
                    />
                  </div>
                </div>

                {/* Ports List */}
                <div>
                  <Label className="mb-2 block">기항지 정보</Label>
                  <div className="space-y-2">
                    {editedData.ports && editedData.ports.length > 0 ? (
                      editedData.ports.map((port, index) => (
                        <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                          <Badge variant="outline">{port.day}일차</Badge>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{port.portName}</p>
                            <p className="text-xs text-gray-500">
                              도착: {port.arrival || '-'} / 출발: {port.departure || '-'}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">기항지 정보가 없습니다</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>가격 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="base-price">기본 가격 *</Label>
                    <Input
                      id="base-price"
                      type="number"
                      value={editedData.basePrice}
                      onChange={(e) => handleFieldChange('basePrice', parseFloat(e.target.value))}
                      data-testid="input-base-price"
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">통화 *</Label>
                    <Input
                      id="currency"
                      value={editedData.currency}
                      onChange={(e) => handleFieldChange('currency', e.target.value)}
                      placeholder="USD, KRW, EUR 등"
                      data-testid="input-currency"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <SaveCruiseActions 
              editedData={editedData}
              extractedData={extractedData}
              onReset={() => setEditedData(extractedData)}
              onCancel={() => {
                setSelectedFile(null);
                setExtractedData(null);
                setEditedData(null);
              }}
              onSuccess={() => {
                setSelectedFile(null);
                setExtractedData(null);
                setEditedData(null);
                setLocation("/admin");
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}

interface SaveCruiseActionsProps {
  editedData: ExtractedCruiseData | null;
  extractedData: ExtractedCruiseData | null;
  onReset: () => void;
  onCancel: () => void;
  onSuccess: () => void;
}

function SaveCruiseActions({ editedData, extractedData, onReset, onCancel, onSuccess }: SaveCruiseActionsProps) {
  const { toast } = useToast();

  const saveMutation = useMutation({
    mutationFn: async (data: ExtractedCruiseData) => {
      const response = await apiRequest("POST", "/api/admin/cruise/save-imported", data);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "저장 완료",
        description: "크루즈가 성공적으로 데이터베이스에 저장되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cruises/search"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/itineraries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sailings"] });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "저장 실패",
        description: error.message || "크루즈 저장 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleDownloadExcel = async () => {
    try {
      const response = await fetch("/api/admin/cruise/export/excel");
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cruises_export_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "다운로드 완료",
        description: "Excel 파일이 다운로드되었습니다.",
      });
    } catch (error) {
      toast({
        title: "다운로드 실패",
        description: "Excel 파일 다운로드 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saveMutation.isPending}
          data-testid="button-cancel"
        >
          <AlertCircle className="w-4 h-4 mr-2" />
          취소하고 새로 시작
        </Button>
        <Button
          variant="outline"
          onClick={handleDownloadExcel}
          disabled={saveMutation.isPending}
          data-testid="button-download-excel"
        >
          <Download className="w-4 h-4 mr-2" />
          Excel 다운로드
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onReset}
          disabled={saveMutation.isPending}
          data-testid="button-reset"
        >
          원본으로 복원
        </Button>
        <Button
          onClick={() => editedData && saveMutation.mutate(editedData)}
          disabled={saveMutation.isPending || !editedData}
          data-testid="button-save-cruise"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              저장 중...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              크루즈 저장
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
