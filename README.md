# Meme Generator

A Next.js 15 meme generator application that allows you to:
- Upload images from your device or select from a gallery
- Add unlimited text boxes with draggable positioning
- Resize text for each text box
- Style text with white color and black border
- Download the final meme as an image file

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- **Image Upload**: Drag and drop or click to upload images
- **Template Gallery**: Choose from popular meme templates (templates need to be added to `/public/templates/`)
- **Unlimited Text Boxes**: Add as many text boxes as you want
- **Draggable Text**: Click and drag text boxes to position them
- **Resizable Text**: Adjust font size for each text box individually
- **Text Styling**: White text with black border for visibility
- **Download**: Export your meme as a PNG image

## Project Structure

```
app/
  page.tsx                    # Main meme generator page
  layout.tsx                  # Root layout
  globals.css                 # Global styles
components/
  meme-editor.tsx            # Canvas-based editor component
  image-upload.tsx           # File upload component
  template-gallery.tsx       # Gallery of meme templates
lib/
  canvas-utils.ts            # Canvas manipulation utilities
public/
  templates/                 # Default meme template images (add your own)
```

## Technologies

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- HTML5 Canvas API

