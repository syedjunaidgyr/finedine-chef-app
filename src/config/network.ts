/**
 * Network Configuration for React Native App
 * 
 * Choose the appropriate configuration based on your setup:
 * 1. USB Device + API on other laptop: Use API_LAPTOP_IP
 * 2. USB Device + API on same laptop: Use SAME_LAPTOP_IP  
 * 3. Android Emulator + API on other laptop: Use EMULATOR_WITH_TUNNEL
 * 4. iOS Simulator + API on other laptop: Use SIMULATOR_WITH_TUNNEL
 */

// Network configurations
export const NETWORK_CONFIGS = {
  // For USB device connecting to API server on other laptop (192.168.1.111)
  API_LAPTOP_IP: 'http://192.168.1.111:4001',
  
  // For USB device connecting to API server on same laptop (192.168.1.2)
  SAME_LAPTOP_IP: 'http://192.168.1.2:4001',
  
  // For Android emulator with port forwarding (run: adb forward tcp:4001 tcp:192.168.1.111:4001)
  EMULATOR_WITH_TUNNEL: 'http://localhost:4001',
  
  // For Android emulator using 10.0.2.2 (alternative)
  EMULATOR_ALT: 'http://10.0.2.2:4001',
  
  // For iOS simulator with port forwarding
  SIMULATOR_WITH_TUNNEL: 'http://localhost:4001',
} as const;

// Current configuration - change this based on your setup
export const CURRENT_CONFIG = NETWORK_CONFIGS.API_LAPTOP_IP;

// Helper function to get the current base URL
export const getBaseURL = (): string => {
  return CURRENT_CONFIG;
};

// Helper function to test connectivity
export const testConnectivity = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${CURRENT_CONFIG}/`, {
      method: 'GET',
      timeout: 5000,
    });
    return response.ok;
  } catch (error) {
    console.error('Connectivity test failed:', error);
    return false;
  }
};

// Network setup instructions
export const getSetupInstructions = (): string => {
  switch (CURRENT_CONFIG) {
    case NETWORK_CONFIGS.API_LAPTOP_IP:
      return `
🔧 USB Device + API on Other Laptop Setup:
1. Ensure both devices are on the same WiFi network
2. API server should be running on 192.168.1.111:4001
3. Your device should be connected via USB
4. No additional configuration needed
      `;
    
    case NETWORK_CONFIGS.SAME_LAPTOP_IP:
      return `
🔧 USB Device + API on Same Laptop Setup:
1. Run API server on this laptop (192.168.1.2:4001)
2. Your device should be connected via USB
3. No additional configuration needed
      `;
    
    case NETWORK_CONFIGS.EMULATOR_WITH_TUNNEL:
      return `
🔧 Android Emulator + API on Other Laptop Setup:
1. Run: adb forward tcp:4001 tcp:192.168.1.111:4001
2. API server should be running on 192.168.1.111:4001
3. Use Android emulator
      `;
    
    case NETWORK_CONFIGS.EMULATOR_ALT:
      return `
🔧 Android Emulator Alternative Setup:
1. API server should be running on 192.168.1.111:4001
2. Use Android emulator
3. This method may not work for external IPs
      `;
    
    case NETWORK_CONFIGS.SIMULATOR_WITH_TUNNEL:
      return `
🔧 iOS Simulator + API on Other Laptop Setup:
1. Run: nc -l 4001 | nc 192.168.1.111 4001
2. API server should be running on 192.168.1.111:4001
3. Use iOS simulator
      `;
    
    default:
      return 'Unknown configuration';
  }
};
