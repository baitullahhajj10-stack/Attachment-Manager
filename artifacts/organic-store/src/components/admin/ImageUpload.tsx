import { useRef, useState, useCallback } from "react";
import { useUpload } from "@workspace/object-storage-web";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, Image as ImageIcon, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  aspectRatio?: "square" | "video" | "banner" | "free";
}

export function ImageUpload({
  value,
  onChange,
  label,
  hint = "JPEG, PNG, WebP or GIF · Max 5 MB",
  aspectRatio = "square",
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile } = useUpload();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const previewClass = {
    square: "aspect-square",
    video: "aspect-video",
    banner: "aspect-[3/1]",
    free: "h-40",
  }[aspectRatio];

  const handleFile = useCallback(
    async (file: File) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast({
          variant: "destructive",
          title: "Unsupported file type",
          description: "Please upload a JPEG, PNG, WebP, or GIF image.",
        });
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Maximum allowed size is 5 MB.",
        });
        return;
      }

      setUploading(true);
      setProgress(10);

      try {
        const result = await uploadFile(file);
        if (!result) throw new Error("Upload returned no result");
        setProgress(100);
        const serveUrl = `/api/storage${result.objectPath}`;
        onChange(serveUrl);
        toast({ title: "Image uploaded successfully" });
      } catch (err: any) {
        toast({
          variant: "destructive",
          title: "Upload failed",
          description: err.message || "Please try again.",
        });
      } finally {
        setUploading(false);
        setProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [uploadFile, onChange, toast]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-2">
      {label && (
        <p className="text-sm font-medium leading-none text-foreground">{label}</p>
      )}

      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-border bg-secondary/30">
          <div className={`${previewClass} w-full overflow-hidden`}>
            <img
              src={value}
              alt="Uploaded"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="shadow-md"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Upload className="w-3.5 h-3.5 mr-1" />}
              Replace
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => onChange("")}
              disabled={uploading}
              className="shadow-md"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Remove
            </Button>
          </div>

          {uploading && (
            <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-3 py-2">
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-white text-xs mt-1">Uploading…</p>
            </div>
          )}
        </div>
      ) : (
        <div
          className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
          onClick={() => !uploading && fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          {uploading ? (
            <>
              <Loader2 className="w-7 h-7 text-primary animate-spin" />
              <div className="w-32 h-1.5 bg-secondary rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">Uploading…</p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">Click or drag image here</p>
              <p className="text-xs text-muted-foreground">{hint}</p>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
