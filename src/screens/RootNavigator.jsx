import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import SigninPage from './SigninPage';
import DashboardLayout from './DashboardLayout';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
        cardStyle: { backgroundColor: '#f8fafc' },
      }}
    >
      {!isAuthenticated ? (
        // Auth Stack
        <Stack.Group
          screenOptions={{
            animationEnabled: false,
            cardStyle: { backgroundColor: '#f8fafc' },
          }}
        >
          <Stack.Screen
            name="SignIn"
            component={SigninPage}
          />
        </Stack.Group>
      ) : (
        // App Stack
        <Stack.Group
          screenOptions={{
            animationEnabled: false,
          }}
        >
          <Stack.Screen
            name="Dashboard"
            component={DashboardLayout}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}