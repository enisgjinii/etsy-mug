# Etsy Mug Designer - Quick Reference Guide

## Getting Started

### Adding Content

- **Text**: Click "T" button or use toolbar → Type in the blue input field
- **Images**: Click image button → Select file from device (mobile works now!)
- **Shapes**: Click shapes button → Choose from preset shapes

### Desktop Layout (1024px and larger)

```
┌─────────────────────────────────────┬──────────────────┐
│                                     │                  │
│        3D Mug Viewer                │  2D Layout View  │
│                                     │  (Interactive)   │
│        Rotate, pan, zoom            │  - Direct edit   │
│                                     │  - Layer panel   │
│                                     │  - Element ctrl  │
└─────────────────────────────────────┴──────────────────┘
                Bottom Toolbar (all tools)
```

### Mobile Layout (under 1024px)

```
┌─────────────────────────────┐
│    3D Mug Viewer            │
│    (Full width)             │
│                             │
└─────────────────────────────┘
    Bottom Toolbar + "View Layout"
    (opens 2D modal when clicked)
```

---

## Keyboard Shortcuts

| Shortcut                   | Action                     |
| -------------------------- | -------------------------- |
| `Ctrl+Z`                   | Undo last change           |
| `Ctrl+Y` or `Ctrl+Shift+Z` | Redo                       |
| `Ctrl+D`                   | Duplicate selected element |
| `Delete` or `Backspace`    | Delete selected element    |
| `G`                        | Toggle grid overlay        |
| `D`                        | Toggle dieline guides      |
| `Ctrl+E`                   | Export design              |

---

## Desktop Editing Features

### 3D Mug Viewer (Left Side)

- **Rotate**: Drag with left mouse button
- **Pan**: Right-click drag or middle-click drag
- **Zoom**: Scroll wheel
- **Select Element**: Click on element surface
- **View Angles**:
  - L button = Left view (225°)
  - R button = Right view (45°)

### 2D Layout Editor (Right Sidebar)

- **Select**: Click any element
- **Move**: Drag to reposition
- **Resize**: Use corner handles
- **Rotate**: Use rotation handle
- **Delete**: Selected element → Delete
- **Edit Text**: Select text element → Edit in bottom editor

### Layer Panel

- **Reorder**: Up/Down arrows
- **Visibility**: Eye icon (hover)
- **Lock/Unlock**: Lock icon
- **Duplicate**: Copy button
- **Delete**: Trash button

### Element Editor (Bottom Panel)

**For Text Elements:**

- Text content (editable input)
- Font family selector
- Text alignment (left, center, right)
- Bold/Italic toggle
- Color picker (12 preset colors)
- Font size slider
- Position (X, Y coordinates)
- Rotation angle

**For Images:**

- Size slider (maintains aspect ratio)
- Position (X, Y coordinates)
- Rotation angle
- Copy/Delete buttons

---

## Mobile Editing Features

### 3D Mug Editor (Primary)

- **Rotate Mug**: Two-finger drag
- **Pan**: Pinch and drag
- **Zoom**: Pinch gesture
- **Select Element**: Tap on surface
- **Element Editor**: Bottom sheet with all controls

### Layout View (Modal)

- **Access**: Tap "View Layout" button in toolbar
- **Close**: Tap outside or close button
- **Edit**: Same as desktop (drag, resize, rotate)
- **Full Screen**: Optimized for phone/tablet

---

## Printable Area Information

### Dimensions

- **Width**: 240mm (9.45")
- **Height**: 100mm (3.94")
- **Aspect Ratio**: 2.4:1 (very wide)

### Safety Zones

- **Red Line**: Actual print boundary
- **Blue Dashed Line**: Safe zone (3mm margin)
- **Important**: Keep designs inside blue line to avoid cutting

### Print Setup

- The mug wraps around (hence the wide rectangular area)
- Handle zone (100-140mm horizontally) is partially obscured
- Top and bottom edges can be cut if content bleeds beyond red line

---

## Common Tasks

### Add Text to Mug

1. Click "T" (Add Text) button
2. Type in the blue input field immediately (autoFocus)
3. Adjust font, size, color using controls below
4. Drag in 2D view or 3D viewer to position
5. Use alignment buttons to center if desired

### Add Image/Logo

1. Click image button
2. Select file from device (supports JPG, PNG, etc.)
3. Drag to position in 2D or 3D view
4. Use corner handles to resize (maintains aspect ratio)
5. Rotate using rotation handle

### Center Element

1. Select element (click on it)
2. Click alignment buttons:
   - **Horizontal align**: First button
   - **Vertical align**: Second button
3. Element snaps to center

### Duplicate Element

1. Select element
2. Click copy button OR Ctrl+D
3. New copy appears slightly offset
4. Move to desired position

### Change Element Order

1. Select element in 2D view
2. Click up/down arrow buttons
3. Elements on top appear in front in 3D view

### Export Design

1. Fill in customer info if prompted:
   - Customer name
   - Etsy order number
   - Optional notes
2. Click "Export" button (green checkmark)
3. Choose export options:
   - Export 2D layout (PNG)
   - Export with dieline guides (PNG)
   - Export 3D preview
4. Download file to device

---

## Troubleshooting

### Text Not Appearing

- Make sure text input field has focus (blue background)
- Click the text element in the canvas
- Check font size isn't 0
- Verify color isn't same as background

### Image Upload Fails

- Check file size (max 10MB)
- Ensure file is JPG, PNG, or SVG
- Try a different file format
- Check browser console for errors

### Zoom Too Far In/Out

- Use scroll wheel to adjust zoom
- Click "R" or "L" buttons to reset view angle
- Refresh page to reset camera completely

### Element Invisible

- Check if element is behind another element (use up arrow)
- Check if color is same as background
- Ensure element isn't outside printable area (red boundary)
- Verify element has non-zero size

### Layout Not Showing (Desktop)

- Window must be 1024px+ wide for sidebar
- Try resizing window
- Check if window is maximized properly

### Layout Hidden (Mobile)

- This is normal - tap "View Layout" button
- Or resize to desktop width if available

---

## Best Practices

### Design Tips

1. ✅ Keep important content inside blue dashed safe zone
2. ✅ Test colors on actual mug (lighting affects appearance)
3. ✅ Use sans-serif fonts for small text (more readable)
4. ✅ High contrast between text and background
5. ✅ Check spelling before exporting
6. ✅ Leave margins around handle zone (100-140mm)

### Performance Tips

1. Use reasonably sized images (< 10MB)
2. Don't add too many layers (slow rendering)
3. Export when done (frees memory)
4. Refresh browser if UI becomes sluggish
5. Close unused tabs in background

### File Management

1. Save exports regularly
2. Use descriptive filenames with order number
3. Keep backup copies
4. Test files before sending to print

---

## Feature Comparison

| Feature            | Desktop    | Mobile     |
| ------------------ | ---------- | ---------- |
| 3D Viewer          | ✅ Yes     | ✅ Yes     |
| 2D Layout          | ✅ Sidebar | ⚠️ Modal   |
| Simultaneous Views | ✅ Always  | ❌ Toggle  |
| Touch Gestures     | ⚠️ Limited | ✅ Full    |
| Keyboard Shortcuts | ✅ All     | ⚠️ Limited |
| Direct 2D Editing  | ✅ Sidebar | ✅ Modal   |
| Export             | ✅ Yes     | ✅ Yes     |
| Layer Panel        | ✅ Sidebar | ⚠️ Editor  |

---

## Support

### Getting Help

1. Hover over buttons for tooltips
2. Check keyboard shortcuts listed above
3. Open browser console (F12) for error details
4. Refresh page if UI unresponsive

### Reporting Issues

- Note error messages from alerts
- Check browser console for technical errors
- Include steps to reproduce
- Provide screenshot if helpful

---

## Shortcuts Reference Card

```
TEXT EDITING
├─ Ctrl+Z     Undo
├─ Ctrl+Y     Redo
├─ Ctrl+D     Duplicate
├─ Delete     Remove element
│
NAVIGATION
├─ G          Toggle grid
├─ D          Toggle dieline
├─ R          Right view (45°)
├─ L          Left view (225°)
│
EXPORT
└─ Ctrl+E     Export design
```

---

**Last Updated**: January 12, 2026
**Version**: 2.0 (Enhanced)
