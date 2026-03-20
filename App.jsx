/**
 * App.jsx — Updated with auto-update integration
 *
 * Changes from your original App.jsx:
 *   1. Import useAppUpdater and UpdateModal from the updates module
 *   2. Call useAppUpdater() in RootNavigator
 *   3. Render <UpdateModal> as a sibling to <Stack.Navigator>
 *
 * The UpdateModal renders over everything — including the Navigator —
 * which is what you want for force updates that block the UI.
 */

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import DashboardLayout from './src/layouts/DashboardLayout';
import ProfilePage from './src/screens/ProfilePage';
import NotificationPage from './src/screens/NotificationPage';
import SigninPage from './src/screens/SigninPage';

// ── Auto-update system ──────────────────────────────────────────────────────
import { useAppUpdater, UpdateModal } from './src/updates';
// ────────────────────────────────────────────────────────────────────────────

const Stack = createNativeStackNavigator();

function SplashScreen() {
  return (
    <View style={{
      flex: 1,
      backgroundColor: '#F6F8FB',
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <ActivityIndicator size="large" color="#2563eb" />
    </View>
  );
}

function RootNavigator() {
  const { isAuthenticated, loading } = useAuth();

  // ── Initialise updater ──────────────────────────────────────────────────
  // useAppUpdater() fires checkForUpdate() on mount automatically.
  // The result drives the UpdateModal below.
  const updater = useAppUpdater();
  // ────────────────────────────────────────────────────────────────────────

  if (loading) {
    return <SplashScreen />;
  }

  return (
    // Fragment — UpdateModal is a sibling, not a child, of the Navigator
    <>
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
              options={{
                animationEnabled: false,
                gestureEnabled: false,
              }}
            />
          </Stack.Group>
        ) : (
          <>
            <Stack.Group screenOptions={{ animationEnabled: false }}>
              <Stack.Screen
                name="Dashboard"
                component={DashboardLayout}
                options={{
                  animationEnabled: false,
                  gestureEnabled: false,
                }}
              />
            </Stack.Group>

            <Stack.Group
              screenOptions={{
                presentation: 'modal',
                animationEnabled: true,
                headerShown: true,
                headerStyle: {
                  backgroundColor: '#f8fafc',
                  elevation: 0,
                  shadowOpacity: 0,
                },
                headerTitleStyle: {
                  fontSize: 18,
                  fontWeight: '600',
                  color: '#0f172a',
                },
                headerTintColor: '#2563eb',
                headerBackTitleVisible: false,
              }}
            >
              <Stack.Screen
                name="ProfilePage"
                component={ProfilePage}
                options={{ title: 'Profile', animationEnabled: true, presentation: 'modal' }}
              />
              <Stack.Screen
                name="NotificationPage"
                component={NotificationPage}
                options={{ title: 'Notifications', animationEnabled: true, presentation: 'modal' }}
              />
            </Stack.Group>
          </>
        )}
      </Stack.Navigator>

      {/*
        UpdateModal renders as a React Native Modal (full-screen overlay).
        It sits outside the Navigator so it can block the entire UI
        when updateStatus === 'force_update'.
      */}
      <UpdateModal updater={updater} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}