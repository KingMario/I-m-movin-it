import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import FifteenPuzzle from './FifteenPuzzle';
import PicturePuzzle from './PicturePuzzle';
import './popup.scss';

type View = 'menu' | '15-puzzle' | 'picture-puzzle';

const App: React.FC = () => {
  const [view, setView] = useState<View>('menu');

  const renderView = () => {
    switch (view) {
      case '15-puzzle':
        return <FifteenPuzzle onBack={() => setView('menu')} />;
      case 'picture-puzzle':
        return <PicturePuzzle onBack={() => setView('menu')} />;
      case 'menu':
      default:
        return (
          <div className="p-4">
            <h1 className="text-lg font-bold mb-4">I'm movin' it</h1>
            <ul>
              <li>
                <button
                  onClick={() => setView('15-puzzle')}
                  className="w-full text-left p-2 hover:bg-gray-100 rounded"
                >
                  15-Puzzle
                </button>
              </li>
              <li>
                <button
                  onClick={() => setView('picture-puzzle')}
                  className="w-full text-left p-2 hover:bg-gray-100 rounded"
                >
                  Picture Puzzle
                </button>
              </li>
            </ul>
          </div>
        );
    }
  };

  return <div>{renderView()}</div>;
};

const container = document.createElement('div');
document.body.appendChild(container);
const root = createRoot(container);
root.render(<App />);
