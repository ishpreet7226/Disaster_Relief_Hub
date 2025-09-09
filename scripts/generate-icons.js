const fs = require('fs')
const path = require('path')

// Simple icon generation script
// In a real project, you'd use a proper image processing library like sharp

const iconSizes = [16, 32, 72, 96, 128, 144, 152, 192, 384, 512]

const svgContent = `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#22c55e;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#16a34a;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Background circle -->
  <circle cx="256" cy="256" r="240" fill="url(#gradient)" stroke="#ffffff" stroke-width="8"/>
  
  <!-- Shield icon -->
  <path d="M256 80L200 120V200C200 240 220 280 256 320C292 280 312 240 312 200V120L256 80Z" fill="#ffffff" stroke="#22c55e" stroke-width="4"/>
  
  <!-- Cross/plus in center -->
  <rect x="240" y="180" width="32" height="8" fill="#22c55e" rx="4"/>
  <rect x="248" y="172" width="8" height="24" fill="#22c55e" rx="4"/>
  
  <!-- Emergency text -->
  <text x="256" y="380" font-family="Arial, sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="#ffffff">RELIEF</text>
</svg>`

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, '..', 'public', 'icons')
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true })
}

// Generate SVG files for each size
iconSizes.forEach(size => {
  const scaledSvg = svgContent.replace('width="512"', `width="${size}"`).replace('height="512"', `height="${size}"`)
  const filename = `icon-${size}x${size}.png`
  const filepath = path.join(iconsDir, filename)
  
  // For now, just create the SVG file - in production you'd convert to PNG
  const svgFilename = `icon-${size}x${size}.svg`
  const svgFilepath = path.join(iconsDir, svgFilename)
  fs.writeFileSync(svgFilepath, scaledSvg)
  
  console.log(`Generated ${svgFilename}`)
})

console.log('Icon generation complete!')
console.log('Note: In production, convert SVG files to PNG using a tool like sharp or imagemagick')
