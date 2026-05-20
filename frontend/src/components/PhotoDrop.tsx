import { useCallback, useState } from "react";
import { Upload, ImageOff } from "lucide-react";

interface Props {
  onFile: (file: File) => void;
  previewUrl: string | null;
  disabled?: boolean;
}

export function PhotoDrop({ onFile, previewUrl, disabled }: Props) {
  const [over, setOver] = useState(false);

  const pick = useCallback(() => {
    if (disabled) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const f = input.files?.[0];
      if (f) onFile(f);
    };
    input.click();
  }, [onFile, disabled]);

  return (
    <div
      onClick={pick}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (disabled) return;
        const file = e.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
      className={`relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition ${
        over
          ? "border-lens-500 bg-lens-100"
          : "border-lens-300 bg-white hover:border-lens-500 hover:bg-lens-50"
      } ${disabled ? "opacity-50" : ""}`}
    >
      {previewUrl ? (
        <img src={previewUrl} alt="preview" className="size-full object-contain" />
      ) : (
        <div className="text-center text-lens-500">
          <Upload className="mx-auto size-8" />
          <p className="mt-2 text-sm">
            Drop a photo, paste from clipboard, or <span className="font-semibold">click to browse</span>.
          </p>
          <p className="mt-1 text-xs">JPEG · PNG · WEBP · up to 8 MB</p>
        </div>
      )}
      {!previewUrl && (
        <div className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-[10px] text-lens-600 backdrop-blur">
          <ImageOff className="size-3" /> never uploaded anywhere except your MiMo key
        </div>
      )}
    </div>
  );
}
