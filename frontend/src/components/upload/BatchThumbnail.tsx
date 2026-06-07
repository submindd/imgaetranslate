"use client";

import type { ImageRecord } from "@/lib/types";

interface Props {
  images: ImageRecord[];
  currentIndex: number;
  onSelect: (index: number) => void;
  onRemove: (imageId: string) => void;
}

const statusLabel: Record<string, string> = {
  uploaded: "已上传",
  ocr_done: "已识别",
  translated: "已翻译",
  inpainted: "已处理",
  error: "失败",
};

const statusColor: Record<string, string> = {
  uploaded: "bg-gray-400",
  ocr_done: "bg-blue-400",
  translated: "bg-green-400",
  inpainted: "bg-purple-400",
  error: "bg-red-400",
};

export default function BatchThumbnail({ images, currentIndex, onSelect, onRemove }: Props) {
  if (images.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {images.map((img, idx) => (
        <div
          key={img.image_id}
          onClick={() => onSelect(idx)}
          className={`
            relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden cursor-pointer
            border-2 transition-all
            ${idx === currentIndex ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-200 hover:border-gray-400"}
          `}
        >
          <img src={img.url} alt={img.filename} className="w-full h-full object-cover" />
          <span
            className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] text-white ${statusColor[img.status]}`}
          >
            {statusLabel[img.status]}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(img.image_id); }}
            className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs
                       flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
