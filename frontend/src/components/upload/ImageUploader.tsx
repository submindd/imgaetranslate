"use client";

import { useRef, useState } from "react";

interface Props {
  onUpload: (files: File[]) => void;
  uploading: boolean;
  imageCount: number;
  maxCount: number;
}

export default function ImageUploader({ onUpload, uploading, imageCount, maxCount }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const remaining = maxCount - imageCount;

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const accepted = Array.from(files).filter(
      (f) => f.type === "image/jpeg" || f.type === "image/png" || f.type === "image/webp"
    );
    if (accepted.length > 0) {
      onUpload(accepted.slice(0, remaining));
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      className={`
        relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
        transition-colors duration-200
        ${dragging ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400 bg-gray-50"}
        ${uploading ? "opacity-50 pointer-events-none" : ""}
        ${remaining <= 0 ? "opacity-40 pointer-events-none" : ""}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {uploading ? (
        <div className="text-gray-500">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
          <p>上传中...</p>
        </div>
      ) : (
        <>
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-600 font-medium">拖拽图片到此处或点击上传</p>
          <p className="text-gray-400 text-sm mt-1">
            支持 JPG / PNG / WebP，单张最大 20MB，最多 {maxCount} 张
          </p>
          <p className="text-gray-400 text-sm">
            剩余可上传: {remaining} 张
          </p>
        </>
      )}
    </div>
  );
}
