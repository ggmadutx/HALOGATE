# PWA Icon Generation Required

This directory requires PWA icons in the following sizes:

## Required Icons

- `icon-192x192.png` - 192x192 pixels
- `icon-512x512.png` - 512x512 pixels

## Specifications

- Format: PNG with transparency support
- Purpose: "any maskable" for adaptive icons
- Design: Should use Halogate branding (teal accent #64FFDA on dark background #0F1524)
- Safe area: For maskable icons, keep important content within the center 80%

## Generation Options

### Option 1: Use the existing favicon

Copy and resize `client/public/favicon.png` to create:

```bash
# Using ImageMagick or similar tool
convert favicon.png -resize 192x192 icon-192x192.png
convert favicon.png -resize 512x512 icon-512x512.png
```

### Option 2: Generate using a PWA icon generator

1. Visit https://realfavicongenerator.net or https://pwa-asset-generator
2. Upload your logo/favicon
3. Download the generated icons
4. Place them in this directory

### Option 3: AI-generated icons

Request icon generation through the platform with specifications:

- Halogate logo/shield icon
- Deep Vault Blue background (#0F1524)
- Halogen Teal accent (#64FFDA)
- Clean, minimal enterprise design
