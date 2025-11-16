// App.tsx
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import MenuScreen from './screens/MenuScreen';
import EventosScreen from './screens/EventosScreen';
import MobiliarioScreen from './screens/MobiliarioScreen';
import ProductosScreen from './screens/ProductosScreen';
import { MobiliarioProvider } from './context/MobiliarioContext';

const Stack = createStackNavigator();

export default function App() {
  return (
    <MobiliarioProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Menu" 
          screenOptions={{ 
            headerShown: false 
          }}
        >
          <Stack.Screen 
            name="Menu" 
            component={MenuScreen} 
          />
          <Stack.Screen 
            name="Eventos" 
            component={EventosScreen} 
          />
          <Stack.Screen 
            name="Mobiliario" 
            component={MobiliarioScreen} 
          />
          <Stack.Screen 
            name="Productos" 
            component={ProductosScreen} 
          />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="auto" />
    </MobiliarioProvider>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1 
  },
});