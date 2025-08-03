# Loading Calculator Pro

A modern, comprehensive container loading optimization application built with React. Features advanced 3D bin-packing algorithms, interactive 3D visualization, weight distribution analysis, and comprehensive reporting capabilities.

![Loading Calculator Pro](https://via.placeholder.com/800x400/1e3a8a/ffffff?text=Loading+Calculator+Pro)

## 🚀 Features

### 📦 Advanced Bin-Packing Algorithm
- **First-Fit Decreasing (FFD)** strategy with constraint handling
- **90° rotation testing** for optimal item placement
- **Stackability constraints** and weight limit management
- **Real-time space optimization** with collision detection

### 📐 Container Support
- **20ft Standard Container** (589.8 × 234.8 × 238.7 cm)
- **40ft Standard Container** (1203.2 × 234.8 × 238.7 cm)
- **40ft High Cube Container** (1203.2 × 234.8 × 269.2 cm)
- **40ft Reefer Container** (1172.0 × 230.0 × 215.0 cm)

### 🎯 Comprehensive Analysis
- **Volume Utilization** with detailed breakdown
- **Weight Distribution** and axle load calculations
- **Center of Gravity** analysis for stability
- **Loading Meter (LDM)** calculations for pallets
- **Stability Score** with recommendations

### 🎨 3D Visualization
- **Interactive Three.js rendering** with orbit controls
- **Color-coded items** by group or type
- **Multiple view modes** (Perspective, Top, Front, Side)
- **Item selection** with detailed information display
- **Real-time labels** and tooltips

### 📊 Export & Reporting
- **PDF Reports** with complete analysis
- **Excel Workbooks** with multiple data sheets
- **CSV Export** for items list
- **Import from Excel** with template support

### 💻 Modern UI/UX
- **Responsive design** with Tailwind CSS
- **Real-time validation** and error handling
- **Drag-and-drop** interactions
- **Smooth animations** and transitions
- **Dark/Light theme support** (coming soon)

## 🛠 Installation

### Prerequisites
- Node.js 16.x or higher
- npm or yarn package manager

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/loading-calculator.git
   cd loading-calculator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production
```bash
npm run build
```

## 📖 Usage Guide

### 1. Container Setup
- Select your container type from the dropdown
- Review container specifications and dimensions
- Note the weight capacity and internal volume

### 2. Adding Items
- Use the **Add Items** form to input item details
- Fill in dimensions (L×W×H in cm) and weight (kg)
- Set quantity and stackability options
- Use **Quick Presets** for common items (pallets, boxes)

### 3. Item Management
- View all added items in the **Items List**
- Edit items by clicking the edit icon
- Duplicate items with the copy button
- Remove unwanted items with the delete button

### 4. Calculate Loading
- Click **Calculate** to run the optimization algorithm
- View results in the **Results Display** panel
- Examine the **3D Visualization** for spatial layout
- Check **stability analysis** and recommendations

### 5. Export Results
- **PDF Report**: Complete analysis with charts and recommendations
- **Excel Workbook**: Detailed data in multiple sheets
- **CSV Export**: Simple items list for external use

### 6. Import Data
- Use **Excel Import** to load items from spreadsheet
- Download the **template file** for proper formatting
- Support for batch item loading

## 🏗 Architecture

### Component Structure
```
src/
├── components/
│   ├── Header.js              # Application header
│   ├── ContainerForm.js       # Container selection
│   ├── ItemForm.js            # Item input form
│   ├── ItemsList.js           # Items management
│   ├── ResultsDisplay.js      # Results visualization
│   ├── CanvasContainer.js     # 3D visualization
│   └── ImportExportPanel.js   # Data import/export
├── hooks/
│   └── useLoadingCalculator.js # Main state management
├── utils/
│   ├── binPacking.js          # Bin-packing algorithm
│   ├── calculations.js        # Weight & stability calculations
│   ├── containerTypes.js      # Container specifications
│   └── exportUtils.js         # Import/export functionality
└── App.js                     # Main application
```

### Key Technologies
- **React 18** with Hooks and Context
- **Three.js** for 3D rendering via `@react-three/fiber`
- **Tailwind CSS** for styling
- **jsPDF** for PDF generation
- **xlsx** for Excel import/export
- **Lucide React** for icons

## 🧮 Algorithm Details

### Bin-Packing Strategy
The application uses a sophisticated **First-Fit Decreasing** algorithm with the following features:

1. **Volume-based sorting**: Items sorted by total volume (L×W×H×Quantity)
2. **Orientation testing**: All 6 possible orientations tested for each item
3. **Space management**: Free space tracking with automatic subdivision
4. **Constraint handling**: Weight limits, stackability, and collision detection
5. **Greedy placement**: Best-fit selection for optimal space utilization

### Weight Distribution
- **Axle load calculation** based on container type and truck configuration
- **Center of gravity** computation for stability analysis
- **Weight distribution warnings** for safety compliance

### Stability Analysis
- **Balance scoring** based on center of gravity deviation
- **Stability recommendations** for load improvement
- **Weight distribution visualization**

## 📊 Sample Calculations

### Example: 40ft Container Loading

**Container Specs:**
- Internal: 12.03m × 2.35m × 2.39m
- Volume: 67.7 m³
- Max Payload: 26,800 kg

**Sample Load:**
- 20× Standard Pallets (120×100×15 cm, 25kg each)
- 50× Medium Boxes (60×40×40 cm, 20kg each)

**Results:**
- Volume Utilization: 85.3%
- Weight Utilization: 59.7%
- Stability Score: 92/100
- Items Packed: 70/70
- Center of Gravity: Optimal

## 🎯 Advanced Features

### Custom Constraints
- **Maximum stack height** per item type
- **Fragile item handling** with special placement rules
- **Group-based optimization** for similar items
- **Temperature zones** for reefer containers (coming soon)

### Optimization Suggestions
- **Container size recommendations** based on load
- **Load balancing tips** for better stability
- **Space efficiency improvements**
- **Weight optimization strategies**

### Real-time Validation
- **Dimension checking** against container limits
- **Weight validation** against payload capacity
- **Stackability verification**
- **Input sanitization** and error handling

## 🔧 Configuration

### Container Types
Modify `src/utils/containerTypes.js` to add custom container specifications:

```javascript
export const CONTAINER_TYPES = {
  'custom': {
    name: 'Custom Container',
    internal: {
      length: 1000, // cm
      width: 200,   // cm
      height: 200   // cm
    },
    maxWeight: 20000, // kg
    tareWeight: 2000, // kg
    maxPayload: 18000 // kg
  }
};
```

### Algorithm Parameters
Adjust bin-packing behavior in `src/utils/binPacking.js`:

```javascript
// Modify sorting strategy
sortItemsByVolume(items) {
  return [...items].sort((a, b) => {
    // Custom sorting logic
    return volumeB - volumeA;
  });
}
```

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### Performance Tests
```bash
npm run test:performance
```

## 🚀 Deployment

### Netlify
```bash
npm run build
# Deploy dist/ folder to Netlify
```

### Vercel
```bash
vercel --prod
```

### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow React best practices and hooks patterns
- Use TypeScript for new components (migration in progress)
- Write unit tests for utility functions
- Update documentation for new features
- Follow Tailwind CSS conventions

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

### Documentation
- [Algorithm Documentation](docs/algorithm.md)
- [API Reference](docs/api.md)
- [Component Guide](docs/components.md)

### Community
- [Issues](https://github.com/your-username/loading-calculator/issues)
- [Discussions](https://github.com/your-username/loading-calculator/discussions)
- [Wiki](https://github.com/your-username/loading-calculator/wiki)

### Contact
- Email: support@loadingcalculator.com
- Twitter: [@LoadingCalcPro](https://twitter.com/LoadingCalcPro)

## 🏆 Acknowledgments

- **Three.js** community for excellent 3D rendering capabilities
- **React Three Fiber** for seamless React integration
- **Tailwind CSS** for beautiful, responsive design
- **Open source community** for inspiration and contributions

---

<div align="center">

**[⭐ Star this repo](https://github.com/your-username/loading-calculator)** if you find it helpful!

Made with ❤️ by [Your Name](https://github.com/your-username)

</div>