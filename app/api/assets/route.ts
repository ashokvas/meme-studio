import { NextResponse } from 'next/server';
import { readdir, access } from 'fs/promises';
import { join } from 'path';
import { constants } from 'fs';

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];

async function findAssetsFolder(): Promise<string | null> {
  const publicPath = join(process.cwd(), 'public');
  // Prioritize lowercase 'assets' folder as per user's setup
  const possiblePaths = [
    join(publicPath, 'assets'),
    join(publicPath, 'Assets'),
  ];

  for (const path of possiblePaths) {
    try {
      await access(path, constants.F_OK);
      return path;
    } catch {
      // Continue to next path
    }
  }
  return null;
}

export async function GET() {
  try {
    const assetsPath = await findAssetsFolder();
    
    if (!assetsPath) {
      return NextResponse.json({ 
        images: [],
        error: 'Assets folder not found. Please create /public/assets/ folder and add your images there.',
        path: join(process.cwd(), 'public', 'assets')
      });
    }
    
    // Read directory contents
    const files = await readdir(assetsPath, { withFileTypes: true });
    
    // Filter for image files
    const imageFiles = files
      .filter((file) => {
        if (!file.isFile()) return false;
        const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        return IMAGE_EXTENSIONS.includes(ext);
      })
      .map((file) => {
        // Use the actual folder name from the path (should be 'assets' or 'Assets')
        const folderName = assetsPath.split(/[/\\]/).pop() || 'assets';
        return {
          name: file.name,
          url: `/${folderName}/${file.name}`,
        };
      });

    return NextResponse.json({ 
      images: imageFiles,
      path: assetsPath,
      count: imageFiles.length
    });
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    console.error('Error reading Assets folder:', error);
    return NextResponse.json({ 
      images: [],
      error: err.message || 'Unknown error reading Assets folder',
      code: err.code
    }, { status: 500 });
  }
}

