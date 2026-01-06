import React, { useState, useEffect, useRef } from 'react';
import Draggable, { DraggableData, DraggableEvent } from 'react-draggable';
import { X, Crop } from 'lucide-react';

import { CanvasItem } from '../types';

interface DraggableItemProps {
    item: CanvasItem;
    onUpdate: (updates: Partial<CanvasItem>) => void;
    onRemove: () => void;
    showGrid: boolean;
    tint?: string | null;
    isSelected: boolean;
    onSelect: () => void;
    hideControls?: boolean;
}

const FONTS = [
    'Inter',
    'Roboto',
    'Playfair Display',
    'Merriweather',
    'Montserrat',
    'Lato',
    'Dancing Script',
    'Great Vibes'
];

const DraggableItem: React.FC<DraggableItemProps> = ({
    item,
    onUpdate,
    onRemove,
    showGrid,
    tint,
    isSelected,
    onSelect,
    hideControls
}) => {
    const [isResizing, setIsResizing] = useState(false);
    const [isCropping, setIsCropping] = useState(false);
    const itemRef = useRef<HTMLDivElement>(null);

    const handleDrag = (e: DraggableEvent, data: DraggableData) => {
        onUpdate({ x: data.x, y: data.y });
    };

    // Resize Logic (Free Resize)
    const handleResizeStart = (e: React.MouseEvent | React.PointerEvent, direction: 'se' | 'sw' | 'ne' | 'nw') => {
        e.stopPropagation();
        e.preventDefault();
        setIsResizing(true);

        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = item.width || (item.type === 'image' ? 200 : 150);
        const startHeight = item.height || (item.type === 'image' ? 200 : 50);
        const startItemX = item.x;
        const startItemY = item.y;

        const handleMove = (moveEvent: PointerEvent) => {
            const clientX = moveEvent.clientX;
            const clientY = moveEvent.clientY;

            const deltaX = clientX - startX;
            const deltaY = clientY - startY;

            let newWidth = startWidth;
            let newHeight = startHeight;
            let newX = startItemX;
            let newY = startItemY;

            if (direction === 'se') {
                newWidth = startWidth + deltaX;
                newHeight = startHeight + deltaY;
            } else if (direction === 'sw') {
                newWidth = startWidth - deltaX;
                newHeight = startHeight + deltaY;
                newX = startItemX + deltaX;
            } else if (direction === 'ne') {
                newWidth = startWidth + deltaX;
                newHeight = startHeight - deltaY;
                newY = startItemY + deltaY;
            } else if (direction === 'nw') {
                newWidth = startWidth - deltaX;
                newHeight = startHeight - deltaY;
                newX = startItemX + deltaX;
                newY = startItemY + deltaY;
            }

            // Constraints
            if (newWidth >= 50 && newWidth <= 800 && newHeight >= 20 && newHeight <= 800) {
                onUpdate({ width: newWidth, height: newHeight, x: newX, y: newY });
            }
        };

        const handleEnd = () => {
            setIsResizing(false);
            document.removeEventListener('pointermove', handleMove);
            document.removeEventListener('pointerup', handleEnd);
        };

        document.addEventListener('pointermove', handleMove, { passive: false });
        document.addEventListener('pointerup', handleEnd);
    };

    // Crop (Pan) Logic
    const handleCropStart = (e: React.MouseEvent) => {
        if (!isCropping || item.type !== 'image') return;
        e.stopPropagation();
        e.preventDefault();

        const startX = e.clientX;
        const startY = e.clientY;
        const startCropX = item.cropX || 50;
        const startCropY = item.cropY || 50;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            // Sensitivity factor
            const deltaX = (moveEvent.clientX - startX) * 0.2;
            const deltaY = (moveEvent.clientY - startY) * 0.2;

            const newCropX = Math.max(0, Math.min(100, startCropX - deltaX));
            const newCropY = Math.max(0, Math.min(100, startCropY - deltaY));

            onUpdate({ cropX: newCropX, cropY: newCropY });
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <Draggable
            position={{ x: item.x, y: item.y }}
            onDrag={handleDrag}
            grid={showGrid ? [20, 20] : undefined}
            bounds="parent"
            disabled={isResizing || isCropping} // Disable drag when resizing or cropping
            nodeRef={itemRef}
            cancel=".interactable"
        >
            <div
                ref={itemRef}
                className={`absolute group ${isCropping ? 'z-50 ring-2 ring-blue-500' : ''}`}
                onPointerDown={(e) => {
                    // Don't trigger selection if clicking an interactable element
                    if ((e.target as HTMLElement).closest('.interactable')) return;
                    e.stopPropagation();
                    onSelect();
                }}
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: item.width || (item.type === 'image' ? 200 : 'auto'),
                    height: item.height || (item.type === 'image' ? 200 : 'auto'),
                    touchAction: 'none',
                    zIndex: isSelected ? 40 : 10
                }}
            >
                {item.type === 'image' ? (
                    <>
                        {/* Image Container (Overflow Hidden) */}
                        <div className="relative w-full h-full overflow-hidden rounded-lg shadow-sm bg-gray-100">
                            <img
                                src={item.content}
                                alt="Vision Item"
                                className={`w-full h-full object-cover select-none ${isCropping ? 'cursor-move opacity-90' : 'pointer-events-none'}`}
                                style={{
                                    objectPosition: `${item.cropX ?? 50}% ${item.cropY ?? 50}%`
                                }}
                                onMouseDown={handleCropStart}
                            />

                            {/* Tint Overlay (Hide when cropping for clarity) */}
                            {tint && !isCropping && (
                                <div
                                    className="absolute inset-0 pointer-events-none mix-blend-multiply transition-colors duration-300"
                                    style={{ backgroundColor: tint, opacity: 0.4 }}
                                />
                            )}
                        </div>

                        {/* Controls (OUTSIDE overflow-hidden container) */}
                        {(isSelected || isResizing || isCropping) && !hideControls && (
                            <>
                                {/* Floating Toolbar for Image */}
                                <div className="absolute -top-14 left-0 z-50 flex gap-2 pb-4 export-hide">
                                    <div
                                        className="interactable bg-white rounded-full p-2.5 shadow-lg cursor-pointer hover:bg-red-50 text-red-500 transition-colors border border-gray-100"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemove();
                                        }}
                                        title="Remove"
                                    >
                                        <X size={20} />
                                    </div>

                                    <div
                                        className={`interactable bg-white rounded-full p-2.5 shadow-lg cursor-pointer transition-colors border border-gray-100 ${isCropping ? 'bg-blue-500 text-white' : 'hover:bg-blue-50 text-gray-600'}`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsCropping(!isCropping);
                                        }}
                                        title={isCropping ? "Done Cropping" : "Crop Image"}
                                    >
                                        <Crop size={20} />
                                    </div>
                                </div>

                                {/* Resize Handles (Hide when cropping) */}
                                {!isCropping && (
                                    <>
                                        <div
                                            className="interactable absolute -bottom-4 -right-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nwse-resize z-50 flex items-center justify-center export-hide"
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                                handleResizeStart(e as any, 'se');
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <div
                                            className="interactable absolute -bottom-4 -left-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nesw-resize z-50 flex items-center justify-center export-hide"
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                                handleResizeStart(e as any, 'sw');
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <div
                                            className="interactable absolute -top-4 -right-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nesw-resize z-50 flex items-center justify-center export-hide"
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                                handleResizeStart(e as any, 'ne');
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <div
                                            className="interactable absolute -top-4 -left-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nwse-resize z-50 flex items-center justify-center export-hide"
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                                handleResizeStart(e as any, 'nw');
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </>
                                )}
                            </>
                        )}
                    </>
                ) : (
                    <div className="relative w-full h-full">
                        {/* Font Selector & Remove */}
                        {(isSelected || isCropping) && !hideControls && (
                            <div className="absolute -top-12 left-0 z-50 flex gap-2 pb-4 export-hide">
                                <select
                                    className="interactable bg-white border border-gray-200 rounded text-sm p-2 shadow-md outline-none cursor-pointer"
                                    value={item.fontFamily || 'Inter'}
                                    onChange={(e) => onUpdate({ fontFamily: e.target.value })}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {FONTS.map(font => (
                                        <option key={font} value={font} style={{ fontFamily: font }}>
                                            {font}
                                        </option>
                                    ))}
                                </select>

                                {/* Crop (Clip) Toggle */}
                                <div
                                    className={`interactable bg-white rounded-full p-2 shadow-md cursor-pointer transition-colors ${isCropping ? 'bg-blue-500 text-white' : 'hover:bg-blue-50 text-gray-600'}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setIsCropping(!isCropping);
                                    }}
                                    title={isCropping ? "Disable Clipping" : "Enable Clipping"}
                                >
                                    <Crop size={18} />
                                </div>

                                <div
                                    className="interactable bg-white rounded-full p-2 shadow-md cursor-pointer hover:bg-red-50 hover:text-red-500 transition-colors text-red-500"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemove();
                                    }}
                                >
                                    <X size={18} />
                                </div>
                            </div>
                        )}

                        <textarea
                            className="interactable w-full h-full text-2xl font-bold text-gray-800 outline-none p-2 border border-transparent hover:border-gray-200 rounded transition-colors min-w-[100px] bg-transparent resize-none"
                            style={{
                                fontFamily: item.fontFamily || 'Inter',
                                fontSize: item.height ? `${Math.max(12, item.height / 3)}px` : '1.5rem',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word',
                                border: isSelected && !hideControls ? '1px dashed #3b82f6' : '1px solid transparent',
                                overflow: isCropping ? 'hidden' : 'visible'
                            }}
                            value={item.content}
                            onChange={(e) => onUpdate({ content: e.target.value })}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelect();
                            }}
                            placeholder="Type something..."
                        />

                        {/* Resize Handles for Text */}
                        {(isSelected || isResizing) && !isCropping && (
                            <>
                                <div
                                    className="interactable absolute -bottom-4 -right-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nwse-resize z-50 flex items-center justify-center export-hide"
                                    onPointerDown={(e) => {
                                        e.stopPropagation();
                                        handleResizeStart(e as any, 'se');
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <div
                                    className="interactable absolute -bottom-4 -left-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nesw-resize z-50 flex items-center justify-center export-hide"
                                    onPointerDown={(e) => {
                                        e.stopPropagation();
                                        handleResizeStart(e as any, 'sw');
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <div
                                    className="interactable absolute -top-4 -right-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nesw-resize z-50 flex items-center justify-center export-hide"
                                    onPointerDown={(e) => {
                                        e.stopPropagation();
                                        handleResizeStart(e as any, 'ne');
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <div
                                    className="interactable absolute -top-4 -left-4 w-10 h-10 bg-white border-2 border-blue-500 rounded-full shadow-lg cursor-nwse-resize z-50 flex items-center justify-center export-hide"
                                    onPointerDown={(e) => {
                                        e.stopPropagation();
                                        handleResizeStart(e as any, 'nw');
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </>
                        )}
                    </div>
                )}
            </div>
        </Draggable>
    );
};

export default DraggableItem;
