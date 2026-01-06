import React from 'react';
import Layout from './components/Layout';
import Canvas from './components/Canvas';
import { CanvasItem } from './types';

function App() {
    const [selectedTint, setSelectedTint] = React.useState<string | null>(null);
    const [items, setItems] = React.useState<CanvasItem[]>(() => {
        const saved = localStorage.getItem('vision-canvas-items');
        return saved ? JSON.parse(saved) : [];
    });
    const [selectedItemId, setSelectedItemId] = React.useState<string | null>(null);
    const [isScreenshotMode, setIsScreenshotMode] = React.useState(false);

    React.useEffect(() => {
        localStorage.setItem('vision-canvas-items', JSON.stringify(items));
    }, [items]);

    const addItem = (item: Omit<CanvasItem, 'id' | 'x' | 'y'>) => {
        const newItem: CanvasItem = {
            ...item,
            id: Date.now().toString(),
            x: 50 + (items.length * 20) % 200, // Offset new items
            y: 50 + (items.length * 20) % 200,
            width: item.width || (item.type === 'image' ? 200 : 300),
            height: item.height || (item.type === 'image' ? 200 : 150),
            fontFamily: item.fontFamily || 'Inter',
        };
        setItems(prev => [...prev, newItem]);
        setSelectedItemId(newItem.id); // Select new item
    };

    return (
        <Layout
            onTintChange={setSelectedTint}
            onAddItem={addItem}
            isScreenshotMode={isScreenshotMode}
        >
            <Canvas
                selectedTint={selectedTint}
                items={items}
                setItems={setItems}
                selectedItemId={selectedItemId}
                onSelectItem={setSelectedItemId}
                isScreenshotMode={isScreenshotMode}
                setIsScreenshotMode={setIsScreenshotMode}
            />
        </Layout>
    );
}

export default App;
