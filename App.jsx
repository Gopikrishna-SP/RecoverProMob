import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import DashboardLayout from './src/layouts/DashboardLayout';
import ProfilePage from './src/screens/ProfilePage';
import NotificationPage from './src/screens/NotificationPage';
import SigninPage from './src/screens/SigninPage';

const Stack = createNativeStackNavigator();

/**
 * 🔄 Loading Screen Component
 * Shows while app initializes and checks auth state
 */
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

  // ✅ Show loading screen while auth state is being checked
  if (loading) {
    return <SplashScreen />;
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
            options={{ 
              animationEnabled: false,
              gestureEnabled: false,
            }}
          />
        </Stack.Group>
      ) : (
        <>
          {/* Main dashboard stack */}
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

          {/* Modal screens - separate group */}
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
              options={{
                title: 'Profile',
                animationEnabled: true,
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="NotificationPage"
              component={NotificationPage}
              options={{
                title: 'Notifications',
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
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}