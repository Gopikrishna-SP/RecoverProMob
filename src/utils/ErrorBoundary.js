/**
 * Error Boundary Component
 * Catches React errors and prevents app crashes
 * Displays fallback UI with error details
 * Logs errors safely
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import logger from '../utils/logger';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fee2e2',
    padding: 16,
    justifyContent: 'center',
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7f1d1d',
    marginBottom: 12,
  },
  errorBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  errorText: {
    color: '#7f1d1d',
    fontSize: 13,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  button: {
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Increment error count
    this.setState((prev) => ({
      error,
      errorInfo,
      errorCount: prev.errorCount + 1,
    }));

    // Log error safely
    logger.error('React Error Boundary caught error', {
      message: error.toString(),
      componentStack: errorInfo.componentStack?.substring(0, 200),
    });

    // If too many errors, might be a critical issue
    if (this.state.errorCount > 5) {
      logger.error('Too many consecutive errors, app may be in critical state');
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.header}>Something Went Wrong</Text>
          <Text style={{ color: '#7f1d1d', marginBottom: 12 }}>
            The app encountered an unexpected error. Try restarting it.
          </Text>

          <ScrollView
            style={styles.errorBox}
            nestedScrollEnabled
            scrollEnabled={false}
          >
            <Text style={styles.errorText}>
              Error: {this.state.error?.toString()}
            </Text>
            {this.state.errorInfo && (
              <Text style={styles.errorText}>
                {'\n'}
                {this.state.errorInfo.componentStack?.substring(0, 500)}
              </Text>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.button} onPress={this.handleReset}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;