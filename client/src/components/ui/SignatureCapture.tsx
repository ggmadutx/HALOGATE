import { useState, useRef, useEffect, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Type, Upload, Trash2 } from "lucide-react";

interface SignatureData {
  type: "typed" | "drawn" | "uploaded";
  data: string;
}

interface SignatureCaptureProps {
  onSignatureComplete: (data: SignatureData) => void;
  typedName?: string;
}

export function SignatureCapture({ onSignatureComplete, typedName: initialTypedName = "" }: SignatureCaptureProps) {
  const [activeTab, setActiveTab] = useState<string>("type");
  const [typedName, setTypedName] = useState(initialTypedName);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    ctx.scale(dpr, dpr);
    ctx.strokeStyle = "hsl(173, 80%, 40%)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  useEffect(() => {
    if (activeTab === "draw") {
      requestAnimationFrame(initCanvas);
    }
  }, [activeTab, initCanvas]);

  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    
    if ("touches" in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    isDrawingRef.current = true;
    const coords = getCanvasCoords(e);
    lastPosRef.current = coords;
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const coords = getCanvasCoords(e);
    
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    
    lastPosRef.current = coords;
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.match(/image\/(png|jpeg|jpg)/)) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setUploadedImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = () => {
    if (activeTab === "type" && typedName.trim()) {
      onSignatureComplete({ type: "typed", data: typedName.trim() });
    } else if (activeTab === "draw") {
      const canvas = canvasRef.current;
      if (canvas) {
        const dataUrl = canvas.toDataURL("image/png");
        onSignatureComplete({ type: "drawn", data: dataUrl });
      }
    } else if (activeTab === "upload" && uploadedImage) {
      onSignatureComplete({ type: "uploaded", data: uploadedImage });
    }
  };

  const isValid = () => {
    if (activeTab === "type") return typedName.trim().length > 0;
    if (activeTab === "draw") {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return imageData.data.some((pixel, i) => i % 4 === 3 && pixel > 0);
    }
    if (activeTab === "upload") return !!uploadedImage;
    return false;
  };

  return (
    <div className="space-y-4" data-testid="signature-capture">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3" data-testid="signature-tabs">
          <TabsTrigger value="type" data-testid="tab-type">
            <Type className="h-4 w-4 mr-2" />
            Type Name
          </TabsTrigger>
          <TabsTrigger value="draw" data-testid="tab-draw">
            <Pencil className="h-4 w-4 mr-2" />
            Draw
          </TabsTrigger>
          <TabsTrigger value="upload" data-testid="tab-upload">
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </TabsTrigger>
        </TabsList>

        <TabsContent value="type" className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Type your full legal name
            </label>
            <Input
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder="Enter your full name"
              data-testid="input-typed-name"
            />
          </div>
          {typedName && (
            <div className="border rounded-md p-6 bg-muted/30 min-h-[100px] flex items-center justify-center">
              <span 
                className="text-3xl text-foreground"
                style={{ fontFamily: "'Brush Script MT', cursive" }}
                data-testid="signature-preview-typed"
              >
                {typedName}
              </span>
            </div>
          )}
        </TabsContent>

        <TabsContent value="draw" className="space-y-4 mt-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-muted-foreground">
                Draw your signature below
              </label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearCanvas}
                data-testid="button-clear-canvas"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear
              </Button>
            </div>
            <div className="border rounded-md bg-white dark:bg-muted/20 touch-none">
              <canvas
                ref={canvasRef}
                className="w-full h-[150px] cursor-crosshair rounded-md"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                data-testid="canvas-signature"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="upload" className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Upload a signature image (PNG or JPG)
            </label>
            <div
              className={`border-2 border-dashed rounded-md p-8 text-center transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              data-testid="dropzone-signature"
            >
              {uploadedImage ? (
                <div className="space-y-4">
                  <img
                    src={uploadedImage}
                    alt="Uploaded signature"
                    className="max-h-[100px] mx-auto"
                    data-testid="image-uploaded-signature"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setUploadedImage(null)}
                    data-testid="button-remove-upload"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Drag and drop your signature image here, or
                  </p>
                  <label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                      data-testid="input-file-upload"
                    />
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>Browse Files</span>
                    </Button>
                  </label>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <Button
        onClick={handleSubmit}
        disabled={!isValid()}
        className="w-full"
        data-testid="button-submit-signature"
      >
        Apply Signature
      </Button>
    </div>
  );
}
