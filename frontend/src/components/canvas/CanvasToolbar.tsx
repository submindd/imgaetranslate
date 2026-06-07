"use client";

interface Props {
  onToggleHighlights: () => void;
  onUndo: () => void;
  onExport: () => void;
  highlightsVisible: boolean;
  canUndo: boolean;
  canExport: boolean;
}

export default function CanvasToolbar({
  onToggleHighlights,
  onUndo,
  onExport,
  highlightsVisible,
  canUndo,
  canExport,
}: Props) {
  return (
    <div className="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg shadow-sm">
      <button
        onClick={onToggleHighlights}
        className={`px-3 py-1.5 text-sm rounded-md transition-colors
          ${highlightsVisible ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
        title="切换显示识别区域"
      >
        <svg className="w-4 h-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
        检测框
      </button>

      <button
        onClick={onUndo}
        disabled={!canUndo}
        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-md
                   hover:bg-gray-200 disabled:opacity-40 transition-colors"
        title="撤销"
      >
        <svg className="w-4 h-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
        </svg>
        撤销
      </button>

      <div className="flex-1" />

      <button
        onClick={onExport}
        disabled={!canExport}
        className="px-4 py-1.5 text-sm bg-blue-500 text-white rounded-md
                   hover:bg-blue-600 disabled:opacity-40 transition-colors font-medium"
        title="导出图片"
      >
        <svg className="w-4 h-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        导出 PNG
      </button>
    </div>
  );
}
