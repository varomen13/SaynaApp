// screens/MenuScreen.js
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ScrollView
} from 'react-native';
import { Ionicons, MaterialIcons, Entypo } from '@expo/vector-icons';

const MenuScreen = ({ navigation }) => {
  const menuOptions = [
    {
      title: 'Eventos',
      icon: 'calendar',
      library: Ionicons,
      screen: 'Eventos',
      color: '#6A1B9A',
      description: 'Gestiona tus eventos y reservas'
    },
    {
      title: 'Mobiliario',
      icon: 'shop',
      library: Entypo,
      screen: 'Mobiliario',
      color: '#BA68C8',
      description: 'Control de mobiliario y equipos'
    },
    {
      title: 'Productos',
      icon: 'inventory',
      library: MaterialIcons,
      screen: 'Productos',
      color: '#4A148C',
      description: 'Inventario de productos'
    }
  ];

  const navigateToScreen = (screen) => {
    navigation.navigate(screen);
  };

  return (
    <View style={styles.container}>
      {/* Fondo con marca de agua */}
      <Image 
        source={require('../assets/globos.png')} 
        style={styles.marcaAgua} 
      />
      
      {/* ScrollView que contiene TODO */}
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Logo y título - ahora dentro del ScrollView */}
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/logo.png')} 
            style={styles.logo} 
          />
          <Text style={styles.appTitle}>SaynaApp</Text>
          <Text style={styles.appSubtitle}>Crea eventos inolvidables</Text>
        </View>

        {/* Mensaje motivador */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>✨ ¡Bienvenid@!</Text>
          <Text style={styles.welcomeText}>
            Cada evento que planeas es una oportunidad para crear momentos mágicos. 
            ¡Hagamos que cada celebración sea extraordinaria!
          </Text>
        </View>

        {/* Tarjetas de navegación */}
        <View style={styles.cardsContainer}>
          {menuOptions.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.card,
                { 
                  borderLeftColor: item.color,
                }
              ]}
              onPress={() => navigateToScreen(item.screen)}
              activeOpacity={0.7}
            >
              <View style={[styles.cardIconContainer, { backgroundColor: `${item.color}15` }]}>
                {item.library === Ionicons && (
                  <Ionicons name={item.icon} size={36} color={item.color} />
                )}
                {item.library === Entypo && (
                  <Entypo name={item.icon} size={36} color={item.color} />
                )}
                {item.library === MaterialIcons && (
                  <MaterialIcons name={item.icon} size={36} color={item.color} />
                )}
              </View>
              
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: item.color }]}>{item.title}</Text>
                <Text style={styles.cardDescription}>{item.description}</Text>
              </View>
              
              <View style={styles.cardArrow}>
                <Ionicons name="chevron-forward" size={24} color={item.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Espacio adicional para hacer scroll */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F8',
  },
  marcaAgua: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 400,
    height: 400,
    resizeMode: 'contain',
    opacity: 0.08,
    transform: [{ translateX: -200 }, { translateY: -200 }],
    zIndex: -1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  logo: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    marginBottom: 15,
  },
  appTitle: {
    fontWeight: '800',
    fontSize: 32,
    color: '#6A1B9A',
    marginBottom: 5,
  },
  appSubtitle: {
    fontWeight: '500',
    fontSize: 16,
    color: '#7B1FA2',
    textAlign: 'center',
    opacity: 0.8,
  },
  welcomeSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 25,
    marginBottom: 25,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F3E5F5',
    shadowColor: '#6A1B9A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6A1B9A',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 14,
    color: '#7B1FA2',
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
    opacity: 0.9,
  },
  cardsContainer: {
    paddingHorizontal: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    opacity: 0.8,
  },
  cardArrow: {
    marginLeft: 8,
    opacity: 0.7,
  },
  bottomSpace: {
    height: 50,
  },
});

export default MenuScreen;