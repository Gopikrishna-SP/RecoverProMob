import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import SigninPage from './src/screens/SigninPage';
import DashboardPage from './src/screens/DashboardPage';
import AllocationPage from './src/screens/AllocationPage';
import VisitLogPage from './src/screens/VisitLogPage';
import MyVisitPage from './src/screens/MyVisitPage';
import NotificationPage from './src/screens/NotificationPage';
import ProfilePage from './src/screens/ProfilePage';

const Stack = createNativeStackNavigator();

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
        <Stack.Group screenOptions={{ animationEnabled: false }}>
          <Stack.Screen
            name="Dashboard"
            component={DashboardPage}
            options={{ animationEnabled: false }}
          />
          <Stack.Screen
            name="Allocation"
            component={AllocationPage}
            options={{
              animationEnabled: true,
              animationTypeForReplace: isAuthenticated ? 'pop' : 'fade',
            }}
          />
          <Stack.Screen
            name="VisitLog"
            component={VisitLogPage}
            options={{
              animationEnabled: true,
              animationTypeForReplace: isAuthenticated ? 'pop' : 'fade',
            }}
          />
          <Stack.Screen
            name="MyVisit"
            component={MyVisitPage}
            options={{
              animationEnabled: true,
              animationTypeForReplace: isAuthenticated ? 'pop' : 'fade',
            }}
          />
          <Stack.Screen
            name="Notification"
            component={NotificationPage}
            options={{
              animationEnabled: true,
              animationTypeForReplace: isAuthenticated ? 'pop' : 'fade',
            }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfilePage}
            options={{
              animationEnabled: true,
              animationTypeForReplace: isAuthenticated ? 'pop' : 'fade',
            }}
          />
        </Stack.Group>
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