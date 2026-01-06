import React, { useState, useEffect } from 'react';
import { Search, Image as ImageIcon, Quote, X, Palette } from 'lucide-react';
import clsx from 'clsx';

import { CanvasItem } from '../types';

interface SidebarProps {
    onTintChange: (color: string | null) => void;
    onAddItem: (item: Omit<CanvasItem, 'id' | 'x' | 'y'>) => void;
}

const PRESET_COLORS = [
    { id: 'original', hex: null, name: 'Original' },
    // Warm / Earthy
    { id: 'beige', hex: '#f5f5dc', name: 'Beige' },
    { id: 'sand', hex: '#e6ccb2', name: 'Sand' },
    { id: 'terracotta', hex: '#e07a5f', name: 'Terracotta' },
    { id: 'peach', hex: '#ffc8dd', name: 'Peach' },
    // Greens / Nature
    { id: 'sage', hex: '#9dc183', name: 'Sage' },
    { id: 'olive', hex: '#708d81', name: 'Olive' },
    { id: 'mint', hex: '#b7e4c7', name: 'Mint' },
    { id: 'forest', hex: '#2d6a4f', name: 'Forest' },
    // Blues / Cool
    { id: 'sky', hex: '#aec6cf', name: 'Sky' },
    { id: 'ocean', hex: '#0077b6', name: 'Ocean' },
    { id: 'navy', hex: '#1d3557', name: 'Navy' },
    { id: 'lavender', hex: '#e6e6fa', name: 'Lavender' },
    // Pinks / Purples
    { id: 'rose', hex: '#ffb7c5', name: 'Rose' },
    { id: 'blush', hex: '#ffcad4', name: 'Blush' },
    { id: 'lilac', hex: '#cdb4db', name: 'Lilac' },
    { id: 'plum', hex: '#7209b7', name: 'Plum' },
    // Mono
    { id: 'charcoal', hex: '#264653', name: 'Charcoal' },
    { id: 'grey', hex: '#d3d3d3', name: 'Grey' },
];

const MOCK_QUOTES = [
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "Everything you’ve ever wanted is on the other side of fear.", author: "George Addair" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Hardships often prepare ordinary people for an extraordinary destiny.", author: "C.S. Lewis" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "I am not what happened to me, I am what I choose to become.", author: "Carl Jung" },
    { text: "Happiness depends upon ourselves.", author: "Aristotle" },
    { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
    { text: "Change the world by being yourself.", author: "Amy Poehler" },
    { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
    { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
    { text: "What we think, we become.", author: "Buddha" },
    { text: "Be the change that you wish to see in the world.", author: "Mahatma Gandhi" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
];

const SEARCH_SUFFIXES = [
    'aesthetic', 'wallpaper', 'background', 'photography', 'photo',
    'picture', 'inspiration', 'vibes', 'style', 'art',
    'poster', 'minimalist', 'high quality', 'HD', '4k',
    'desktop', 'iphone', 'tumblr', 'pinterest', 'dream'
];

const Sidebar: React.FC<SidebarProps> = ({ onTintChange, onAddItem }) => {
    const [activeTab, setActiveTab] = useState<'photos' | 'quotes'>('photos');
    const [searchQuery, setSearchQuery] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [quotes, setQuotes] = useState(MOCK_QUOTES);
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);

    // Helper to generate Bing URL with variations
    const getBingUrl = (query: string, index: number) => {
        const suffix = SEARCH_SUFFIXES[index % SEARCH_SUFFIXES.length];
        const fullQuery = `${query} ${suffix}`;
        return `https://tse2.mm.bing.net/th?q=${encodeURIComponent(fullQuery)}&w=400&h=400&c=7&rs=1&p=0`;
    };

    // Perform initial load
    useEffect(() => {
        if (activeTab === 'photos' && images.length === 0) {
            const defaultQuery = "aesthetic wallpaper";
            const newImages = Array.from({ length: 12 }).map((_, i) =>
                getBingUrl(defaultQuery, i)
            );
            setImages(newImages);
        }
    }, []);

    // Fetch Quotes from Wikiquote
    const fetchQuotes = async (query: string) => {
        if (!query) return;
        setIsLoading(true);
        try {
            // 1. Search for the page title
            const searchRes = await fetch(`https://en.wikiquote.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=1&namespace=0&format=json&origin=*`);
            const searchData = await searchRes.json();

            if (searchData[1] && searchData[1].length > 0) {
                let title = searchData[1][0];

                // 2. Fetch the page content
                let parseRes = await fetch(`https://en.wikiquote.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=text&format=json&origin=*`);
                let parseData = await parseRes.json();
                let html = parseData.parse?.text?.['*'];

                if (html) {
                    const parser = new DOMParser();
                    let doc = parser.parseFromString(html, 'text/html');

                    // CHECK FOR HUB PAGES (e.g. "Seasons: 1 2 3...")
                    const seasonLinks = Array.from(doc.querySelectorAll('a')).filter(a =>
                        a.title.toLowerCase().includes('season') || a.innerText.toLowerCase().includes('season')
                    );

                    // If it's a hub page, pick a random season/link to fetch instead
                    if (seasonLinks.length > 0) {
                        const randomLink = seasonLinks[Math.floor(Math.random() * seasonLinks.length)];
                        const newTitle = randomLink.title.replace('w:', ''); // Clean title

                        // Fetch the SEASON page
                        parseRes = await fetch(`https://en.wikiquote.org/w/api.php?action=parse&page=${encodeURIComponent(newTitle)}&prop=text&format=json&origin=*`);
                        parseData = await parseRes.json();
                        html = parseData.parse?.text?.['*'];
                        if (html) {
                            doc = parser.parseFromString(html, 'text/html');
                            title = newTitle; // Update title for author attribution
                        }
                    }

                    // 3. INTELLIGENT PARSING (SECTION AWARE)
                    const validQuotes: { text: string, author: string }[] = [];

                    // Helper to check if text is garbage
                    const isGarbage = (text: string) => {
                        const lower = text.toLowerCase();
                        return (
                            text.length < 20 || // Too short
                            text.length > 400 || // Too long
                            lower.includes('http') || // URL
                            lower.includes('retrieved') || // Citation metadata
                            lower.includes('isbn') || // Book metadata
                            /^[a-z\s]+-[a-z\s]+$/i.test(text) // "Actor - Character" pattern (Cast list)
                        );
                    };

                    // Get the main content container
                    const content = doc.querySelector('.mw-parser-output');
                    if (content) {
                        let currentSection = 'Intro';
                        let isBadSection = false;

                        // Iterate through direct children to track sections
                        Array.from(content.children).forEach(child => {
                            // Update Section
                            if (child.tagName === 'H2' || child.tagName === 'H3') {
                                const headerText = child.textContent?.trim() || '';
                                currentSection = headerText;

                                // Check if this is a "Bad" section
                                const lowerHeader = headerText.toLowerCase();
                                isBadSection = (
                                    lowerHeader.includes('about') ||
                                    lowerHeader.includes('external links') ||
                                    lowerHeader.includes('see also') ||
                                    lowerHeader.includes('references') ||
                                    lowerHeader.includes('cast') ||
                                    lowerHeader.includes('bibliography')
                                );
                            }

                            // If we are in a bad section, skip content
                            if (isBadSection) return;

                            // Process Lists (UL/DL)
                            if (child.tagName === 'UL' || child.tagName === 'DL') {
                                const items = Array.from(child.querySelectorAll('li, dd'));
                                items.forEach(item => {
                                    // Skip nested lists' parent items if they are just containers
                                    // Actually, we want the text of the LI, but NOT the text of its children ULs (citations)

                                    // Clone to safely manipulate
                                    const clone = item.cloneNode(true) as HTMLElement;

                                    // Remove nested lists (citations/sources)
                                    const nestedLists = clone.querySelectorAll('ul, dl, ol');
                                    nestedLists.forEach(n => n.remove());

                                    const text = clone.innerText.trim();

                                    if (isGarbage(text)) return;

                                    // Check for Dialogue format: "Character: Quote"
                                    const boldTag = item.querySelector('b');
                                    if (boldTag) {
                                        const character = boldTag.innerText.replace(':', '').trim();
                                        // Check if the bold text is actually part of the quote text we extracted
                                        if (text.includes(character)) {
                                            const quoteText = text.replace(`${character}:`, '').trim();
                                            if (quoteText.length > 10 && !isGarbage(quoteText)) {
                                                validQuotes.push({
                                                    text: quoteText,
                                                    author: `${character} (${title})`
                                                });
                                                return;
                                            }
                                        }
                                    }

                                    // Standard quote
                                    validQuotes.push({
                                        text: text.replace(/\[\d+\]/g, ''), // Remove [1]
                                        author: title
                                    });
                                });
                            }
                        });
                    }

                    // Shuffle and slice
                    const shuffled = validQuotes.sort(() => 0.5 - Math.random()).slice(0, 20);

                    if (shuffled.length > 0) {
                        setQuotes(shuffled);
                    } else {
                        setQuotes(MOCK_QUOTES.filter(q => q.text.toLowerCase().includes(query.toLowerCase())));
                    }
                }
            } else {
                setQuotes(MOCK_QUOTES.filter(q => q.text.toLowerCase().includes(query.toLowerCase())));
            }
        } catch (err) {
            console.error("Quote fetch error", err);
            setQuotes(MOCK_QUOTES);
        } finally {
            setIsLoading(false);
        }
    };

    // Search Effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (activeTab === 'photos') {
                if (searchQuery.trim().length > 2) {
                    setIsLoading(true);
                    setPage(0);
                    const newImages = Array.from({ length: 12 }).map((_, i) =>
                        getBingUrl(searchQuery.trim(), i)
                    );
                    setImages(newImages);
                    setIsLoading(false);
                } else if (searchQuery.trim() === '') {
                    // If search is cleared, revert to default
                    const defaultQuery = "aesthetic wallpaper";
                    const newImages = Array.from({ length: 12 }).map((_, i) =>
                        getBingUrl(defaultQuery, i)
                    );
                    setImages(newImages);
                }
            } else {
                // Quotes Search
                if (searchQuery.trim().length > 2) {
                    fetchQuotes(searchQuery.trim());
                } else {
                    setQuotes(MOCK_QUOTES);
                }
            }
        }, 1000); // 1s debounce for API

        return () => clearTimeout(timer);
    }, [searchQuery, activeTab]);

    const loadMore = () => {
        if (activeTab === 'photos') {
            const nextPage = page + 1;
            setPage(nextPage);
            const startIdx = nextPage * 12;
            const moreImages = Array.from({ length: 12 }).map((_, i) =>
                getBingUrl(searchQuery.trim(), startIdx + i)
            );
            setImages(prev => [...prev, ...moreImages]);
        }
    };

    return (
        <aside className="w-full h-full bg-white border-r border-gray-100 flex flex-col shadow-sm">
            <div className="p-6 border-b border-gray-50 hidden md:block">
                <h1 className="text-2xl font-bold text-gray-800 mb-1 tracking-tight">VisionCanvas</h1>
                <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Desktop Goal Mapper</p>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100">
                <button
                    onClick={() => { setActiveTab('photos'); setSearchQuery(''); }}
                    className={clsx(
                        'flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative',
                        activeTab === 'photos' ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
                    )}
                >
                    <ImageIcon size={16} />
                    Photos
                    {activeTab === 'photos' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900" />}
                </button>
                <button
                    onClick={() => { setActiveTab('quotes'); setSearchQuery(''); }}
                    className={clsx(
                        'flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative',
                        activeTab === 'quotes' ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
                    )}
                >
                    <Quote size={16} />
                    Quotes
                    {activeTab === 'quotes' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900" />}
                </button>
            </div>

            {/* Color Palette (Only in Photos tab) */}
            {activeTab === 'photos' && (
                <div className="p-4 border-b border-gray-50">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Color Tone</p>
                        <div className="flex items-center gap-2">
                            <label htmlFor="custom-color" className="cursor-pointer text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1">
                                <Palette size={12} />
                                Custom
                            </label>
                            <input
                                id="custom-color"
                                type="color"
                                className="w-0 h-0 opacity-0 absolute"
                                onChange={(e) => {
                                    setSelectedColor(e.target.value);
                                    onTintChange(e.target.value);
                                }}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-6 gap-2">
                        {PRESET_COLORS.map((color) => (
                            <button
                                key={color.id}
                                onClick={() => {
                                    setSelectedColor(color.hex);
                                    onTintChange(color.hex);
                                }}
                                className={clsx(
                                    'w-8 h-8 rounded-full transition-transform hover:scale-110 focus:outline-none border border-gray-200',
                                    selectedColor === color.hex && 'ring-2 ring-offset-2 ring-gray-400 scale-110'
                                )}
                                style={{ backgroundColor: color.hex || '#ffffff' }}
                                title={color.name}
                            >
                                {color.id === 'original' && <X size={14} className="mx-auto text-gray-400" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Search & Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="px-4 pt-4 pb-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder={activeTab === 'photos' ? "Search photos..." : "Search quotes (e.g. SRK, Friends)..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-gray-200 outline-none transition-all placeholder-gray-400"
                        />
                        {isLoading && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {activeTab === 'photos' ? (
                        <>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                {images.map((src, index) => (
                                    <div
                                        key={index}
                                        draggable={window.innerWidth >= 768}
                                        onDragStart={(e) => {
                                            if (window.innerWidth < 768) {
                                                e.preventDefault();
                                                return;
                                            }
                                            e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'image', src }));
                                            e.dataTransfer.effectAllowed = 'copy';
                                        }}
                                        className="h-32 rounded-lg overflow-hidden cursor-grab active:cursor-grabbing hover:opacity-90 transition-opacity group relative bg-gray-100 no-callout"
                                        onClick={() => {
                                            // Tap-to-add for all devices (standardized)
                                            onAddItem({ type: 'image', content: src });
                                        }}
                                        onContextMenu={(e) => e.preventDefault()}
                                    >
                                        <img
                                            src={src}
                                            alt="Vision Board Element"
                                            className="w-full h-full object-cover select-none"
                                            loading="lazy"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400?text=Error';
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                                        {/* Mobile Tap Indicator */}
                                        <div className="md:hidden absolute bottom-1 right-1 bg-white/80 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] font-bold text-gray-600 uppercase tracking-tight shadow-sm pointer-events-none">
                                            Tap
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {images.length > 0 && searchQuery.length > 2 && (
                                <button
                                    onClick={loadMore}
                                    className="w-full py-2 bg-gray-50 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors mb-4"
                                >
                                    Load More Results
                                </button>
                            )}
                        </>
                    ) : (
                        <div className="space-y-3">
                            {quotes.map((quote, index) => (
                                <div
                                    key={index}
                                    draggable={window.innerWidth >= 768}
                                    onDragStart={(e) => {
                                        if (window.innerWidth < 768) {
                                            e.preventDefault();
                                            return;
                                        }
                                        e.dataTransfer.setData('text/plain', JSON.stringify({
                                            type: 'text',
                                            content: quote.text,
                                            author: quote.author
                                        }));
                                        e.dataTransfer.effectAllowed = 'copy';
                                    }}
                                    className="p-4 bg-gray-50 rounded-xl cursor-grab active:cursor-grabbing hover:bg-gray-100 transition-colors group border border-transparent hover:border-gray-200"
                                    onClick={() => {
                                        // Tap-to-add for all devices (standardized)
                                        onAddItem({ type: 'text', content: quote.text });
                                    }}
                                >
                                    <p className="text-sm text-gray-800 font-medium mb-2 leading-relaxed font-serif">"{quote.text}"</p>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">— {quote.author}</p>
                                </div>
                            ))}
                            {quotes.length === 0 && !isLoading && (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    No quotes found. Try searching for a famous person or movie.
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
