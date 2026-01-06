import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import DraggableItem from './DraggableItem';
import { Download, Type, Grid, X, Camera } from 'lucide-react';
import html2canvas from 'html2canvas';

import { CanvasItem } from '../types';

interface CanvasProps {
    selectedTint: string | null;
    items: CanvasItem[];
    setItems: React.Dispatch<React.SetStateAction<CanvasItem[]>>;
    selectedItemId: string | null;
    onSelectItem: (id: string | null) => void;
    isScreenshotMode: boolean;
    setIsScreenshotMode: React.Dispatch<React.SetStateAction<boolean>>;
}

const Canvas: React.FC<CanvasProps> = ({
    selectedTint,
    items,
    setItems,
    selectedItemId,
    onSelectItem,
    isScreenshotMode,
    setIsScreenshotMode
}) => {
    const [showGrid, setShowGrid] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [exportImage, setExportImage] = useState<string | null>(null);
    const canvasRef = useRef<HTMLDivElement>(null);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const data = e.dataTransfer.getData('text/plain');
        if (!data) return;

        try {
            const parsed = JSON.parse(data);
            const rect = canvasRef.current?.getBoundingClientRect();
            if (!rect) return;

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const newItem: CanvasItem = {
                id: Date.now().toString(),
                type: parsed.type,
                content: parsed.type === 'text' ? parsed.content : parsed.src,
                x: x - 100,
                y: y - 100,
                width: parsed.type === 'image' ? 200 : 300,
                height: parsed.type === 'image' ? 200 : 150,
                fontFamily: 'Inter',
            };

            setItems((prev) => [...prev, newItem]);
        } catch (err) {
            console.error('Drop error', err);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const updateItem = (id: string, updates: Partial<CanvasItem>) => {
        setItems((prev) => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    };

    const removeItem = (id: string) => {
        setItems((prev) => prev.filter(item => item.id !== id));
    };

    const toggleScreenshotMode = () => {
        setIsScreenshotMode(true);
        onSelectItem(null);

        // Push a dummy state so the back button can be intercepted
        window.history.pushState({ screenshotMode: true }, '');

        const handlePopState = () => {
            setIsScreenshotMode(false);
        };

        window.addEventListener('popstate', handlePopState, { once: true });

        // Auto-exit after 15s
        setTimeout(() => {
            setIsScreenshotMode((current) => {
                if (current) {
                    window.history.back(); // This will trigger handlePopState
                }
                return false;
            });
        }, 15000);
    };

    const exportCanvas = async () => {
        if (!canvasRef.current || isExporting) return;

        setIsExporting(true);
        onSelectItem(null);

        const safetyTimeout = setTimeout(() => {
            if (isExporting) {
                setIsExporting(false);
                alert('Export is taking longer than expected. Please try again.');
            }
        }, 30000);

        await new Promise(resolve => setTimeout(resolve, 500));

        try {
            const isMobile = window.innerWidth < 768;
            const canvas = await html2canvas(canvasRef.current, {
                scale: isMobile ? 1 : 2,
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
                imageTimeout: 15000,
                onclone: (clonedDoc) => {
                    const elementsToHide = clonedDoc.querySelectorAll('.export-hide');
                    elementsToHide.forEach(el => {
                        (el as HTMLElement).style.display = 'none';
                    });
                }
            });

            const dataUrl = canvas.toDataURL('image/png');

            if (isMobile) {
                setExportImage(dataUrl);
            } else {
                const link = document.createElement('a');
                link.href = dataUrl;
                link.download = `vision-board-${Date.now()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }

        } catch (err) {
            console.error('Export failed', err);
            alert('Export failed. Please try "Screenshot Mode" instead!');
        } finally {
            clearTimeout(safetyTimeout);
            setIsExporting(false);
        }
    };

    return (
        <div className={`flex-1 h-full bg-gray-100 flex flex-col items-center justify-start md:justify-center p-4 md:p-8 relative overflow-auto ${isScreenshotMode ? 'p-0' : ''}`}>
            {/* Toolbar */}
            {!isScreenshotMode && (
                <div className="sticky md:absolute top-0 md:top-4 right-0 md:right-4 bg-white rounded-lg md:rounded-full shadow-sm p-2 flex gap-2 z-[60] w-full md:w-auto justify-center md:justify-start mb-4 md:mb-0 export-hide">
                    <button
                        onClick={() => setShowGrid(!showGrid)}
                        className={`p-2 rounded-full transition-colors ${showGrid ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:bg-gray-50'}`}
                        title="Toggle Grid"
                    >
                        <Grid size={20} />
                    </button>
                    <button
                        onClick={() => {
                            const newItem: CanvasItem = {
                                id: Date.now().toString(),
                                type: 'text',
                                content: 'New Mantra',
                                x: 50,
                                y: 50,
                                width: 300,
                                height: 100,
                                fontFamily: 'Inter',
                            };
                            setItems((prev) => [...prev, newItem]);
                        }}
                        className="p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-800 rounded-full transition-colors"
                        title="Add Text"
                    >
                        <Type size={20} />
                    </button>

                    <div className="w-px h-6 bg-gray-200 my-auto mx-1" />

                    <button
                        onClick={toggleScreenshotMode}
                        className="p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-800 rounded-full transition-colors flex items-center gap-2"
                        title="Screenshot Mode"
                    >
                        <Camera size={20} />
                        <span className="text-xs font-medium md:hidden">Clean View</span>
                    </button>

                    <div className="w-px h-6 bg-gray-200 my-auto mx-1" />

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            exportCanvas();
                        }}
                        disabled={isExporting}
                        className={`px-4 py-2 bg-gray-900 text-white rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${isExporting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}
                    >
                        {isExporting ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        ) : (
                            <Download size={16} />
                        )}
                        <span>{isExporting ? 'Exporting...' : 'Export'}</span>
                    </button>
                </div>
            )}

            {/* Screenshot Mode Overlay */}
            {isScreenshotMode && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[20000] bg-black/80 text-white px-6 py-3 rounded-full flex items-center gap-4 shadow-2xl animate-in slide-in-from-top-4 duration-300">
                    <span className="text-sm font-medium">Screenshot Mode Active! Take your screenshot now.</span>
                    <button
                        onClick={() => window.history.back()}
                        className="bg-white/20 hover:bg-white/30 p-1 rounded-full transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Canvas Area */}
            <div
                ref={canvasRef}
                className="bg-white shadow-xl relative overflow-hidden transition-all duration-300 flex-shrink-0"
                style={{
                    width: '100%',
                    maxWidth: '1280px',
                    aspectRatio: window.innerWidth < 768 ? 'auto' : '16/9',
                    minHeight: window.innerWidth < 768 ? '600px' : 'auto',
                    backgroundImage: showGrid ? 'radial-gradient(#e5e7eb 1px, transparent 1px)' : 'none',
                    backgroundSize: '20px 20px'
                }}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onSelectItem(null);
                    }
                }}
            >
                {items.map((item) => (
                    <DraggableItem
                        key={item.id}
                        item={item}
                        onUpdate={(updates: Partial<CanvasItem>) => updateItem(item.id, updates)}
                        onRemove={() => removeItem(item.id)}
                        showGrid={showGrid}
                        tint={selectedTint}
                        isSelected={selectedItemId === item.id}
                        onSelect={() => onSelectItem(item.id)}
                        hideControls={isScreenshotMode}
                    />
                ))}

                {items.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 pointer-events-none p-8 text-center">
                        <p className="text-xl font-bold mb-2 text-gray-400">Your vision starts here</p>
                        <p className="text-sm md:text-base">
                            {window.innerWidth < 768
                                ? 'Tap "Add Photos & Quotes" above to begin'
                                : 'Drag images or quotes from the sidebar to begin'}
                        </p>
                    </div>
                )}
            </div>

            {/* Export Preview Modal */}
            {exportImage && createPortal(
                <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">Save Your Vision</h3>
                            <button
                                onClick={() => setExportImage(null)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X size={24} className="text-gray-500" />
                            </button>
                        </div>
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="w-full aspect-video bg-gray-50 rounded-xl overflow-hidden shadow-inner mb-6">
                                <img src={exportImage} alt="Exported Vision Board" className="w-full h-full object-contain" />
                            </div>
                            <div className="space-y-3 mb-6">
                                <p className="text-gray-900 font-semibold">Ready to save!</p>
                                <p className="text-sm text-gray-500 leading-relaxed">
                                    Long press the image above and select <span className="font-bold text-gray-700">"Save to Photos"</span>.
                                </p>
                            </div>
                            <button onClick={() => setExportImage(null)} className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">
                                Done
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default Canvas;
