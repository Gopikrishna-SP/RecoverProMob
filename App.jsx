import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import DashboardLayout from './src/layouts/DashboardLayout';
import ProfilePage from './src/screens/ProfilePage';
import SigninPage from './src/screens/SigninPage';

const Stack = createNativeStackNavigator();

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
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
        animationEnabled: false,
        cardStyle: { backgroundColor: '#f8fafc' },
      }}
    >
      {!isAuthenticated ? (
        <Stack.Group screenOptions={{ animationEnabled: false }}>
          <Stack.Screen
            name="Signin"
            component={SigninPage}
            options={{ animationEnabled: false }}
          />
        </Stack.Group>
      ) : (
        <>
          <Stack.Group screenOptions={{ animationEnabled: false }}>
            <Stack.Screen
              name="Dashboard"
              component={DashboardLayout}
              options={{ animationEnabled: false }}
            />
          </Stack.Group>
          <Stack.Group screenOptions={{ presentation: 'modal', animationEnabled: true }}>
            <Stack.Screen
              name="ProfilePage"
              component={ProfilePage}
              options={{
                animationEnabled: true,
                presentation: 'modal',
              }}
            />
          </Stack.Group>
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    // Initialize app and hide splash screen
    const prepare = async () => {
      try {
        // Simulate initialization (API calls, auth check, etc.)
        // Add any async initialization logic here
        // await checkAuthentication();
        // await loadInitialData();

        // Show splash for minimum 2.5 seconds for better UX
        await new Promise(resolve => setTimeout(resolve, 2500));
      } catch (e) {
        console.warn('Error during app initialization:', e);
      } finally {
        // Hide splash screen and show app
        await SplashScreen.hideAsync();
        setAppReady(true);
      }
    };

    prepare();
  }, []);

  // Show splash screen while loading
  if (!appReady) {
    return null; // Return null to keep native splash visible
  }

  // After splash, show main app
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}