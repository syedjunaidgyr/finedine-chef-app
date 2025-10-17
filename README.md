# Chef Inventory App

A modern React Native CLI application for D&D Chefs to manage inventory, purchase requests, purchase orders, transfers, and generate reports with AI assistance.

## Features

### 🔐 Authentication
- User registration and login
- Password change functionality
- Role-based access control

### 📋 Purchase Requests (PR)
- Create new purchase requests
- View and filter purchase requests
- Update existing purchase requests
- AI-generated purchase requests
- Approve and manage AI-created PRs

### 📦 Purchase Orders (PO)
- View purchase orders
- Update purchase order status
- Track GRN (Goods Received Note)
- Invoice and billing management

### 🔄 Inter-Branch Transfers
- Create new transfers
- View transfer history
- Update transfer status
- Execute transfers

### 📊 Dashboard & Reports
- Real-time dashboard with key metrics
- Inventory valuation reports
- Cost analysis reports
- Supplier performance reports
- Waste analysis reports
- Inter-branch transfer reports
- GRN tracking reports
- Shelf life tracking reports
- Inventory turnover reports

### 🤖 AI Features
- AI-powered purchase request generation
- Demand prediction
- Stock transfer suggestions
- Prediction accuracy tracking

## Tech Stack

- **React Native CLI** (0.82.0) - Cross-platform mobile development
- **TypeScript** - Type safety and better development experience
- **React Navigation** - Navigation between screens
- **React Native Paper** - Material Design components
- **Axios** - HTTP client for API calls
- **AsyncStorage** - Local data persistence
- **React Native Vector Icons** - Icon library
- **React Native Gesture Handler** - Touch gesture handling
- **React Native Safe Area Context** - Safe area handling

## Project Structure

```
src/
├── components/
│   └── common/          # Reusable UI components
│       ├── Button.tsx
│       ├── Input.tsx
│       └── Card.tsx
├── constants/
│   └── index.ts         # App constants and theme
├── context/
│   └── AppContext.tsx   # Global state management
├── navigation/
│   └── AppNavigator.tsx # Navigation configuration
├── screens/
│   ├── auth/            # Authentication screens
│   ├── dashboard/       # Dashboard screen
│   ├── purchaseRequests/ # PR management screens
│   ├── purchaseOrders/  # PO management screens
│   ├── transfers/       # Transfer management screens
│   ├── reports/         # Report screens
│   └── common/          # Common screens (loading, etc.)
├── services/
│   └── api.ts           # API service layer
└── types/
    └── index.ts         # TypeScript type definitions
```

## Installation

1. **Prerequisites**
   - Node.js (>=20)
   - React Native CLI
   - Android Studio (for Android development)
   - Xcode (for iOS development, macOS only)

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Run the App**
   ```bash
   # Android
   npm run android
   
   # iOS (macOS only)
npm run ios

   # Start Metro bundler
   npm start
   ```

## API Integration

The app integrates with a backend API based on the provided Postman collection. Update the `API_CONFIG.BASE_URL` in `src/constants/index.ts` to point to your API server.

### API Endpoints Used

- **Authentication**: `/login`, `/register`, `/change-password`
- **Purchase Requests**: `/api/createPurchaseRequest`, `/api/getPurchaseRequests`, etc.
- **Purchase Orders**: `/api/createPurchaseOrder`, `/api/getPurchaseOrder`, etc.
- **Stock Management**: `/api/stock/getStock`, `/api/stock/createStock`, etc.
- **Transfers**: `/api/transfers/initiate`, `/api/transfers`, etc.
- **AI & Predictions**: `/api/pr/generate-prs`, `/api/pr/predict-demand`, etc.
- **Reports**: `/api/generateInventoryDashboard`, `/api/generateInventoryReport`, etc.

## Configuration

### Environment Variables
Update the API base URL in `src/constants/index.ts`:
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://your-api-server.com', // Update this
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};
```

### Theme Customization
The app uses a comprehensive design system defined in `src/constants/index.ts`. You can customize:
- Colors
- Typography
- Spacing
- Border radius
- Shadows

## Features Implementation Status

### ✅ Completed
- Project setup and configuration
- Authentication system
- Navigation structure
- API service layer
- Common UI components
- Dashboard screen
- Purchase Request list and creation
- TypeScript types and interfaces
- State management with Context API

### 🚧 In Progress
- Purchase Request view, update, and AI generation screens
- Purchase Order screens
- Transfer management screens
- Report screens

### 📋 Planned
- Enhanced error handling
- Offline support
- Push notifications
- Advanced filtering and search
- Data export functionality
- Performance optimizations

## Development Guidelines

### Code Style
- Use TypeScript for all new files
- Follow React Native best practices
- Use functional components with hooks
- Implement proper error handling
- Add loading states for async operations

### Component Guidelines
- Create reusable components in `src/components/common/`
- Each screen should have its own CSS file
- Use the design system constants for consistency
- Implement proper accessibility features

### State Management
- Use Context API for global state
- Local state for component-specific data
- AsyncStorage for persistent data
- Proper loading and error states

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary software for D&D Chefs.

## Support

For support and questions, please contact the development team.