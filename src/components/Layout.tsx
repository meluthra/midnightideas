import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';

import { CanvasItem } from '../types';

interface LayoutProps {
    children: React.ReactNode;
    onTintChange: (tint: string | null) => void;
    onAddItem: (item: any) => void;
    isScreenshotMode?: boolean;
}

const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return isMobile;
};

const Layout: React.FC<LayoutProps> = ({ children, onTintChange, onAddItem, isScreenshotMode }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const isMobile = useIsMobile();

    const handleAddItem = (item: any) => {
        onAddItem(item);
        if (isMobile) {
            setIsSidebarOpen(false);
        }
    };

    const mobileDrawer = (
        <>
            {/* Sidebar Overlay - Mobile Only */}
            <div
                className={`fixed inset-0 bg-black/60 z-[50000] md:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar Drawer - Mobile Only */}
            <div className={`
                fixed inset-y-0 left-0 w-80 bg-white shadow-2xl z-[50001] transform transition-transform duration-300 ease-in-out md:hidden
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                {isMobile && <Sidebar onTintChange={onTintChange} onAddItem={handleAddItem} />}
            </div>
        </>
    );

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans text-gray-900">
            {/* Desktop Sidebar */}
            {!isScreenshotMode && !isMobile && (
                <aside className="hidden md:flex w-80 border-r border-gray-100 bg-white flex-col z-10">
                    <Sidebar onTintChange={onTintChange} onAddItem={handleAddItem} />
                </aside>
            )}

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col relative overflow-hidden z-0">
                {/* Mobile Header */}
                {!isScreenshotMode && (
                    <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 z-[50001]">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-xl">V</span>
                            </div>
                            <h1 className="font-bold text-lg tracking-tight">VisionCanvas</h1>
                        </div>
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 hover:bg-gray-50 rounded-xl transition-colors"
                        >
                            <Menu size={24} />
                        </button>
                    </header>
                )}

                {/* Mobile Header Spacer */}
                {!isScreenshotMode && <div className="h-16 md:hidden flex-shrink-0" />}

                {children}
            </main>

            {/* Mobile Sidebar Portal */}
            {!isScreenshotMode && isMobile && typeof document !== 'undefined' && createPortal(mobileDrawer, document.body)}
        </div>
    );
};

export default Layout;
