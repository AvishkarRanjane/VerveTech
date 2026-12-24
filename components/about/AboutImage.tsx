"use client";

import { useSettings } from "@/hooks/useSettings";
import { useSettingsStore } from "@/hooks/useSettingsStore";
import { useRole } from "@/hooks/useRole";
import { uploadFile } from "@/lib/storage";
import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AboutImage() {
  const { settings } = useSettings();
  const { draftSettings, setDraft } = useSettingsStore();
  const { isManager } = useRole();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const imageUrl =
    draftSettings?.aboutImageUrl !== undefined
      ? draftSettings.aboutImageUrl
      : settings?.aboutImageUrl || "/og-image.png";

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];

    setIsUploading(true);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const url = await uploadFile(file, `site/about-${Date.now()}-${safeName}`);
      setDraft({ aboutImageUrl: url });
      toast({
        title: "Image Uploaded",
        description: "Click 'Save All' at the bottom to publish this studio image.",
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description:
          error instanceof Error ? error.message : "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative aspect-[4/5] rounded-3xl overflow-hidden glass-panel p-2.5 border border-primary/20 group">
      <img
        src={imageUrl}
        alt="VerveTech titanium engineering studio collection"
        className="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
      />

      {isManager && (
        <>
          <button
            type="button"
            aria-label="Upload studio image"
            className="absolute inset-2.5 rounded-2xl bg-background/55 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
            onClick={() => document.getElementById("about-image-upload")?.click()}
          >
            {isUploading ? (
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            ) : (
              <>
                <ImagePlus className="w-10 h-10 mb-2 text-primary" />
                <span className="text-sm font-medium text-foreground bg-background/90 px-4 py-1.5 rounded-full shadow-sm">
                  Change Studio Image
                </span>
              </>
            )}
          </button>
          <input
            id="about-image-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleImageChange}
            disabled={isUploading}
          />
        </>
      )}
    </div>
  );
}
