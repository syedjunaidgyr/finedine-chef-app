import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

const NetworkTest: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testConnection = async (url: string, description: string) => {
    try {
      addResult(`Testing ${description}: ${url}`);
      const response = await axios.get(url, { timeout: 5000 });
      addResult(`✅ ${description} - Status: ${response.status}`);
      return true;
    } catch (error: any) {
      addResult(`❌ ${description} - Error: ${error.message}`);
      return false;
    }
  };

  const runAllTests = async () => {
    setTesting(true);
    setResults([]);
    
    addResult('Starting network connectivity tests...');
    
    // Test different URLs
    const tests = [
      { url: 'http://192.168.1.111:4001/', description: 'Server Root (IP)' },
      { url: 'http://10.0.2.2:4001/', description: 'Server Root (Android Emulator)' },
      { url: 'http://localhost:4001/', description: 'Server Root (iOS Simulator)' },
      { url: 'http://192.168.1.111:4001/api/auth/login', description: 'Login Endpoint (IP)' },
      { url: 'http://10.0.2.2:4001/api/auth/login', description: 'Login Endpoint (Android Emulator)' },
      { url: 'http://localhost:4001/api/auth/login', description: 'Login Endpoint (iOS Simulator)' },
    ];

    for (const test of tests) {
      await testConnection(test.url, test.description);
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }

    addResult('Network tests completed!');
    setTesting(false);
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Network Connectivity Test</Text>
      <Text style={styles.description}>
        This tool helps diagnose network connectivity issues between your React Native app and the API server.
      </Text>

      <TouchableOpacity 
        style={[styles.button, testing && styles.buttonDisabled]} 
        onPress={runAllTests}
        disabled={testing}
      >
        <Text style={styles.buttonText}>
          {testing ? 'Testing...' : 'Run Network Tests'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, styles.clearButton]} 
        onPress={clearResults}
      >
        <Text style={styles.buttonText}>Clear Results</Text>
      </TouchableOpacity>

      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Test Results:</Text>
        {results.map((result, index) => (
          <Text key={index} style={styles.resultText}>{result}</Text>
        ))}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Troubleshooting Tips:</Text>
        <Text style={styles.infoText}>
          • If IP address tests fail, try Android Emulator URL (10.0.2.2)
        </Text>
        <Text style={styles.infoText}>
          • Make sure your API server is running on port 4001
        </Text>
        <Text style={styles.infoText}>
          • Check that device and server are on the same network
        </Text>
        <Text style={styles.infoText}>
          • Try: adb reverse tcp:4001 tcp:4001
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
  },
  title: {
    ...TYPOGRAPHY.h2,
    textAlign: 'center',
    marginBottom: SPACING.md,
    color: COLORS.text,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: COLORS.gray400,
  },
  clearButton: {
    backgroundColor: COLORS.secondary,
  },
  buttonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.white,
  },
  resultsContainer: {
    backgroundColor: COLORS.backgroundTertiary,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.lg,
    maxHeight: 300,
  },
  resultsTitle: {
    ...TYPOGRAPHY.h3,
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  resultText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  infoContainer: {
    backgroundColor: COLORS.infoLight,
    padding: SPACING.md,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.info,
  },
  infoTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  infoText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
});

export default NetworkTest;
