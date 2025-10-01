# 🌿 Jungle Card Hunt 🐯

A thrilling jungle-themed memory card game built with vanilla HTML, CSS, and JavaScript. Embark on a safari adventure to hunt for matching animal cards in the wild jungle! Test your memory skills as you discover tigers, elephants, monkeys, and other exotic creatures.

## ✨ Features
- **🌿 Immersive Jungle Theme**: Beautiful light green background with bright green cards
- **🐾 Wild Animal Cards**: 40+ jungle animals including tigers, elephants, monkeys, birds, and more
- **🎮 Multiple Grid Sizes**: Choose between 4x4 and 6x6 grid layouts
- **📊 Live Statistics**: Real-time score tracking, move counter, and timer
- **⌨️ Full Keyboard Support**: Navigate with arrow keys, flip with Enter/Space
- **📱 Responsive Design**: Perfect on both mobile and desktop devices
- **🎵 Audio Feedback**: Satisfying sound effects for matches and mismatches
- **🎊 Visual Effects**: Confetti celebration when you find matches
- **♿ Accessible**: Screen reader friendly with proper ARIA labels

## 🚀 Getting Started

### Quick Start
1. Clone or download this repository
2. Open `index.html` in your web browser
3. Start hunting for matching animal cards!

### Development
If you're using VS Code, install the Live Server extension for auto-reload during development.

## 🎮 How to Play

1. **Start the Hunt**: Click "Restart" to begin your jungle adventure
2. **Choose Your Challenge**: Select 4x4 (16 cards) or 6x6 (36 cards) grid
3. **Find Matching Pairs**: Click cards to flip them and reveal jungle animals
4. **Match & Score**: Find matching animal pairs to earn points
5. **Complete the Safari**: Match all pairs to win!

## ⌨️ Controls

### Mouse/Touch
- **Flip Cards**: Click on any card to reveal the animal
- **Restart Game**: Click the "Restart" button
- **Change Grid**: Use the "Grid" dropdown (automatically restarts)

### Keyboard
- **Navigate**: Use arrow keys (↑↓←→) to move between cards
- **Flip Card**: Press Enter or Space to flip the focused card
- **Restart**: Tab to "Restart" button and press Enter

## 🏆 Scoring System

- **✅ Correct Match**: +10 points
- **❌ Wrong Match**: -1 point (score never goes below 0)
- **📊 Track Progress**: Monitor your score, moves, and time

## 🎨 Customization

### Animal Cards
Edit the `symbolsPool` array in `script.js` to add or change animals:
```javascript
let symbolsPool = [
  '🐯','🦁','🐘','🦒','🦏','🦛','🦓','🦘','🐒','🦧',
  // Add your favorite animals here!
];
```

### Theme Colors
Modify CSS variables in `styles.css`:
```css
:root {
  --accent: #22c55e;     /* Card color */
  --accent-2: #16a34a;   /* Card gradient */
  /* Customize your jungle theme! */
}
```

### Grid Size
Change the default grid size in `index.html`:
```html
<option value="4" selected>4 x 4</option>
<option value="6">6 x 6</option>
```

## 🌐 Deployment

This game is ready to deploy on any static hosting service:
- **Vercel**: See `DEPLOYMENT.md` for detailed instructions
- **Netlify**: Drag and drop the folder
- **GitHub Pages**: Enable in repository settings
- **Any static host**: Just upload the files!

## 🛠️ Technical Details

- **Pure Vanilla**: No frameworks or dependencies
- **Modern CSS**: Flexbox, Grid, and CSS animations
- **Web Audio API**: Dynamic sound generation
- **Canvas API**: Confetti particle effects
- **Accessibility**: WCAG compliant with ARIA labels

## 📄 License

MIT License - Feel free to use this game in your own projects!

## 🤝 Contributing

Found a bug or want to add a feature? Contributions are welcome!
1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

**Happy Hunting in the Jungle! 🌿🐯**
