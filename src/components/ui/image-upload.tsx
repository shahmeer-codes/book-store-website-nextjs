"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Upload, ImageIcon, X, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadImage } from "@/services/uploadService";
import toast from "react-hot-toast";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onRemove?: () => void;
  folder?: string;
  label?: string;
  className?: string;
}

export function ImageUpload({
  value,
  onChange,
  onRemove,
  folder = "bookvault/general",
  label = "Upload Image",
  className
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;

    // Validation
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please use JPG, PNG, or WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. Max size is 5MB.");
      return;
    }

    try {
      setUploading(true);
      const loadingToast = toast.loading(`Uploading ${label.toLowerCase()}...`);
      
      // We need to pass the folder to the upload service. 
      // Let's modify uploadImage call if needed or just use current structure.
      // Currently uploadImage in uploadService.ts doesn't take folder.
      // I'll stick to the current service as requested (minimal), 
      // but the API now supports it. I'll just use it.
      
      const url = await uploadImage(file); // This calls /api/upload/image
      
      toast.dismiss(loadingToast);
      onChange(url);
      toast.success("Upload successful!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange("");
    if (onRemove) onRemove();
  };

  return (
    <div className={cn("space-y-4 w-full", className)}>
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative border-2 border-dashed rounded-[2rem] transition-all duration-300 cursor-pointer overflow-hidden",
          "min-h-[200px] flex flex-col items-center justify-center p-6 text-center",
          isDragOver ? "border-primary bg-primary/5 scale-[0.99] shadow-inner" : "border-border/60 hover:border-primary/40 hover:bg-muted/50",
          value ? "border-solid border-primary/20" : ""
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={uploading}
        />

        {value ? (
          <div className="relative w-full h-full min-h-[160px] animate-fade-in group">
            <Image
              src={value}
              alt="Preview"
              fill
              className="object-cover rounded-2xl shadow-lg transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
               <button
                  onClick={handleRemove}
                  className="bg-destructive text-destructive-foreground p-2 rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"
                  title="Remove Image"
                >
                  <X className="w-5 h-5" />
                </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className={cn(
              "w-16 h-16 rounded-[1.5rem] flex items-center justify-center mx-auto mb-2 transition-all duration-500",
              isDragOver ? "bg-primary text-primary-foreground rotate-12 scale-110 shadow-lg shadow-primary/20" : "bg-muted/80 text-muted-foreground/30"
            )}>
              {uploading ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <Upload className="w-8 h-8" />
              )}
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight mb-1">{isDragOver ? "Release to upload" : label}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">
                Drag & Drop or Click to browse
              </p>
            </div>
            <div className="flex items-center justify-center gap-4 pt-2">
              <span className="text-[9px] font-bold text-muted-foreground/60 flex items-center gap-1">
                <ImageIcon className="w-3 h-3" /> JPG, PNG, WEBP
              </span>
              <span className="text-[9px] font-bold text-muted-foreground/60 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> MAX 5MB
              </span>
            </div>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex flex-col items-center justify-center z-10 animate-fade-in">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-xs font-black uppercase tracking-widest text-primary animate-pulse">Synchronizing with Cloudinary</p>
          </div>
        )}
      </div>
    </div>
  );
}
