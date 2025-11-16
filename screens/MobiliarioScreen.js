// screens/MobiliarioScreen.js
import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, TextInput, Modal, Alert } from 'react-native';
import { Ionicons, MaterialIcons, Entypo } from '@expo/vector-icons';
import { MobiliarioContext } from '../context/MobiliarioContext';

const MobiliarioScreen = ({ route, navigation }) => {
  const { eventoId } = route?.params || {};
  const {
    mobiliario,
    agregarItem,
    eliminarItem,
    asignarMobiliarioEvento,
    fetchMobiliario
  } = useContext(MobiliarioContext);

  const [modalVisible, setModalVisible] = useState(false);
  const [nuevoItem, setNuevoItem] = useState('');
  const [nuevoColor, setNuevoColor] = useState('');
  const [nuevoTamano, setNuevoTamano] = useState('');
  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [itemEliminar, setItemEliminar] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    fetchMobiliario();
  }, []);

  const agregarItemLocal = async () => {
    if (nuevoItem.trim() === '' || nuevoColor.trim() === '' || nuevoTamano.trim() === '') {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }
    const ok = await agregarItem({ nombre: nuevoItem.trim(), color: nuevoColor.trim(), tamano: nuevoTamano.trim() });
    if (!ok) {
      Alert.alert('Error', 'Este item ya existe o hubo un error');
      return;
    }
    Alert.alert('Éxito', 'Mobiliario agregado correctamente');
    setNuevoItem(''); setNuevoColor(''); setNuevoTamano('');
    setModalVisible(false);
  };

  const eliminarItemPorNombre = async () => {
    if (itemEliminar.trim() === '') {
      Alert.alert('Error', 'Por favor ingresa un nombre');
      return;
    }
    const ok = await eliminarItem(itemEliminar.trim());
    if (!ok) {
      Alert.alert('Error', 'No se encontró el item o hubo un error');
      return;
    }
    Alert.alert('Éxito', 'Item eliminado correctamente');
    setItemEliminar('');
    setModalEliminarVisible(false);
  };

  const agregarAlEvento = async (id_mobiliario) => {
    if (!eventoId) return;
    await asignarMobiliarioEvento(eventoId, id_mobiliario);
    Alert.alert('Éxito', 'Mobiliario asignado al evento');
    fetchMobiliario();
  };

  const listaDisponibles = (mobiliario || []).filter(i => i.estado === 'disponible');

  return (
    <View style={styles.container}>
      <Image source={require('../assets/azul.png')} style={styles.globoAzul} />
      <Image source={require('../assets/rojo.png')} style={styles.globoRojo} />

      <View style={styles.header}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <Text style={styles.headerText}>SaynaApp</Text>
      </View>

      {!eventoId && (
        <View style={styles.opcionesContainer}>
          <TouchableOpacity style={styles.botonOpcion} onPress={() => setModalVisible(true)}>
            <Text style={styles.textoBotonOpcion}>Agregar Mobiliario +</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.botonOpcion} onPress={() => setModalEliminarVisible(true)}>
            <Text style={styles.textoBotonOpcion}>Eliminar Mobiliario</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView style={styles.listaMobiliario}>
        {listaDisponibles.length === 0 && <Text style={{ margin: 10 }}>No hay mobiliario disponible</Text>}
        {listaDisponibles.map(item => (
          <View key={item.id_mobiliario} style={styles.itemBox}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.itemTitulo}>• {item.nombre}</Text>
              <Text style={styles.itemSubtitulo}>Color: {item.color}</Text>
              <Text style={styles.itemSubtitulo}>Tamaño: {item.tamano}</Text>
            </View>
            {eventoId && (
              <TouchableOpacity style={styles.btnAgregar} onPress={() => agregarAlEvento(item.id_mobiliario)}>
                <Text style={styles.btnTexto}>➕ Agregar al evento</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.menuBtn} onPress={() => setMenuVisible(!menuVisible)}>
        <Text style={styles.menuTexto}>{menuVisible ? '✕' : '☰'}</Text>
      </TouchableOpacity>

      {menuVisible && (
        <View style={styles.menuDesplegable}>
          <Text style={styles.menuTitulo}>Menú Principal</Text>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => {
              setMenuVisible(false);
              navigation.navigate('Menu');
            }}
          >
            <Ionicons name="home" size={20} color="#6A1B9A" />
            <Text style={styles.menuTextoItem}>Menú Principal</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => {
              setMenuVisible(false);
              navigation.navigate('Eventos');
            }}
          >
            <Ionicons name="calendar" size={20} color="#6A1B9A" />
            <Text style={styles.menuTextoItem}>Eventos</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, styles.menuItemActivo]}>
            <Entypo name="shop" size={20} color="#6A1B9A" />
            <Text style={[styles.menuTextoItem, styles.menuTextoItemActivo]}>Mobiliario</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => {
              setMenuVisible(false);
              navigation.navigate('Productos');
            }}
          >
            <MaterialIcons name="inventory" size={20} color="#6A1B9A" />
            <Text style={styles.menuTextoItem}>Productos</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal Agregar */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>➕ Agregar Nuevo Mobiliario</Text>
            <TextInput style={styles.input} placeholder="Nombre del mobiliario" placeholderTextColor="#888" value={nuevoItem} onChangeText={setNuevoItem} />
            <TextInput style={styles.input} placeholder="Color" placeholderTextColor="#888" value={nuevoColor} onChangeText={setNuevoColor} />
            <TextInput style={styles.input} placeholder="Tamaño" placeholderTextColor="#888" value={nuevoTamano} onChangeText={setNuevoTamano} />
            <View style={styles.botonesModalContainer}>
              <TouchableOpacity style={styles.btnGuardar} onPress={agregarItemLocal}>
                <Text style={styles.btnTexto}>✅ Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnTexto}>❌ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Eliminar */}
      <Modal visible={modalEliminarVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>🗑️ Eliminar Mobiliario</Text>
            <Text style={styles.modalSubtitulo}>Ingresa el nombre exacto del item a eliminar:</Text>
            <TextInput style={styles.input} placeholder="Ej: mesa redonda" placeholderTextColor="#888" value={itemEliminar} onChangeText={setItemEliminar} />
            <View style={styles.botonesModalContainer}>
              <TouchableOpacity style={styles.btnEliminar} onPress={eliminarItemPorNombre}>
                <Text style={styles.btnTexto}>🗑️ Eliminar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalEliminarVisible(false)}>
                <Text style={styles.btnTexto}>❌ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F8' },
  header: { backgroundColor: '#FFB6C1', alignItems: 'center', paddingVertical: 15, borderBottomLeftRadius: 25, borderBottomRightRadius: 25, marginTop: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8 },
  logo: { width: 70, height: 70, resizeMode: 'contain', marginBottom: 8 },
  headerText: { fontWeight: '800', fontSize: 22, color: '#6A1B9A', textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  opcionesContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 15, paddingHorizontal: 10 },
  botonOpcion: { backgroundColor: '#BA68C8', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 25 },
  textoBotonOpcion: { fontWeight: '700', fontSize: 16, color:'#FFFFFF', textAlign:'center' },
  listaMobiliario: { flex: 1, marginTop: 10, paddingHorizontal: 15 },
  itemBox: { backgroundColor:'#E1BEE7', padding:18, borderRadius:20, marginBottom:12, borderLeftWidth:5, borderLeftColor:'#6A1B9A', flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  itemTitulo: { fontWeight:'600', fontSize:17, color:'#4A148C', textTransform:'capitalize' },
  itemSubtitulo: { fontSize:14, color:'#4A148C', marginTop:3 },
  btnAgregar: { backgroundColor:'#4CAF50', paddingVertical:5, paddingHorizontal:10, borderRadius:10, alignSelf:'center' },
  btnTexto: { color:'#fff', fontWeight:'700' },
  globoAzul: { position:'absolute', left:-25, top:70, width:130, height:130, resizeMode:'contain', zIndex:-1, opacity:0.8 },
  globoRojo: { position:'absolute', right:-20, bottom:50, width:130, height:130, resizeMode:'contain', zIndex:-1, opacity:0.8 },
  menuBtn: { position:'absolute', bottom:100, left:30, backgroundColor:'#FFD700', borderRadius:30, width:60, height:60, alignItems:'center', justifyContent:'center' },
  menuTexto: { fontSize:28, fontWeight:'bold', color:'#6A1B9A' },
  menuDesplegable: { position:'absolute', bottom:175, left:30, backgroundColor:'#FFF8F8', padding:20, borderRadius:20, width:200, borderWidth:2, borderColor:'#FFD700' },
  menuTitulo: { fontSize:18, fontWeight:'800', marginBottom:15, color:'#6A1B9A', textAlign:'center' },
  menuItem: { flexDirection:'row', alignItems:'center', marginBottom:12, padding:8, borderRadius:10 },
  menuItemActivo: { backgroundColor:'#F3E5F5' },
  menuTextoItem: { fontSize:16, fontWeight:'600', marginLeft:10, color:'#7B1FA2' },
  menuTextoItemActivo: { color:'#4A148C', fontWeight:'700' },
  modalContainer: { flex:1, justifyContent:'center', backgroundColor:'rgba(0,0,0,0.7)', padding:25 },
  modalContent: { backgroundColor:'#FFF8F8', borderRadius:20, padding:25, borderWidth:2, borderColor:'#FFB6C1' },
  modalTitulo: { fontSize:20, fontWeight:'800', marginBottom:15, color:'#6A1B9A', textAlign:'center' },
  modalSubtitulo: { fontSize:14, color:'#666', marginBottom:15, textAlign:'center' },
  input: { borderBottomWidth:2, borderColor:'#BA68C8', marginBottom:20, padding:12, fontSize:16, borderRadius:8, backgroundColor:'#F3E5F5' },
  botonesModalContainer: { flexDirection:'row', justifyContent:'space-between' },
  btnGuardar: { backgroundColor:'#4CAF50', padding:12, borderRadius:15, flex:1, marginRight:10 },
  btnEliminar: { backgroundColor:'#F44336', padding:12, borderRadius:15, flex:1, marginRight:10 },
  btnCancelar: { backgroundColor:'#9E9E9E', padding:12, borderRadius:15, flex:1 },
});

export default MobiliarioScreen;
