import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_IMAGE, USER_IMAGE_KEY } from '../hooks/useFifteenPuzzleGame';
import { getFile, saveFile } from '../utils/fileStore';
import './options.scss';

const App: React.FC = () => {
  const [userImage, setUserImage] = useState<string>(DEFAULT_IMAGE);

  // Load user image from storage on mount
  useEffect(() => {
    (async () => {
      // Try to load previously saved base64 image from IndexedDB
      try {
        const base64 = await getFile(USER_IMAGE_KEY);
        if (base64) {
          setUserImage(base64);
          return;
        }
      } catch {
        setUserImage(DEFAULT_IMAGE);
      }
    })();
  }, []);

  // Handle user image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target?.result as string;
      setUserImage(base64);
      try {
        await saveFile(USER_IMAGE_KEY, base64);
      } catch {
        // If saving to IndexedDB fails, keep preview in-memory only.
      }
    };
    reader.readAsDataURL(file);
  };

  // Select a persistent local file (File System Access API)
  const handleChooseLocalFile = async () => {
    // showOpenFilePicker is only available in secure contexts on Chromium-based browsers
    const w = window as unknown as {
      showOpenFilePicker?: (...args: unknown[]) => Promise<unknown>;
    };
    if (typeof w.showOpenFilePicker === 'function') {
      try {
        // Request a single image file
        const [handle] = (await w.showOpenFilePicker({
          types: [
            { accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] } },
          ],
        })) as unknown[];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const file: File = await (handle as any).getFile();
        // Read file as base64 and save into IndexedDB
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const base64 = ev.target?.result as string;
          setUserImage(base64);
          try {
            await saveFile(USER_IMAGE_KEY, base64);
          } catch {
            // ignore failures
          }
        };
        reader.readAsDataURL(file);
      } catch {
        // user cancelled or permission denied - ignore
      }
    } else {
      // FS API not available - fallback to standard upload
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e: Event) => {
        handleImageUpload(e as unknown as React.ChangeEvent<HTMLInputElement>);
      };
      input.click();
    }
  };

  // Restore default image
  const handleRestoreImage = async () => {
    try {
      await saveFile(USER_IMAGE_KEY, null);
    } finally {
      setUserImage(DEFAULT_IMAGE);
    }
  };

  return (
    <div className="p-4 bg-sky-100 min-h-screen flex flex-col items-center justify-center">
      <h2 className="text-lg font-bold mb-4 text-sky-800">
        Picture Puzzle Image
      </h2>
      <div className="flex flex-col items-center gap-2 w-full max-w-xs">
        <div className="w-32 h-32 flex items-center justify-center bg-sky-200 rounded shadow border border-sky-300">
          <img
            src={userImage}
            alt="Current puzzle preview"
            className="max-w-full max-h-full object-contain rounded"
          />
        </div>
        <label className="block mt-2 w-full">
          <span className="sr-only">Choose image</span>
          <div className="flex gap-2">
            <button
              onClick={handleChooseLocalFile}
              className="flex-1 px-2 py-1 rounded text-xs bg-sky-200 text-sky-800 hover:bg-sky-300 border border-sky-300"
            >
              Choose Local File
            </button>
            <input
              type="file"
              accept="image/*"
              className="hidden text-xs text-sky-700 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-sky-200 file:text-sky-800 hover:file:bg-sky-300"
              onChange={handleImageUpload}
            />
          </div>
        </label>
        {userImage && (
          <button
            onClick={handleRestoreImage}
            className="mt-1 px-2 py-1 rounded text-xs bg-sky-200 text-sky-800 hover:bg-sky-300 border border-sky-300 w-full"
          >
            Restore Starry Night
          </button>
        )}
      </div>
    </div>
  );
};

const container = document.createElement('div');
document.body.appendChild(container);
const root = createRoot(container);
root.render(<App />);
