// screens/ProductosScreen.js
import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, TextInput, Modal, Alert } from 'react-native';
import { Ionicons, MaterialIcons, Entypo } from '@expo/vector-icons';
import { MobiliarioContext } from '../context/MobiliarioContext';

const ProductosScreen = ({ navigation }) => {
  const { productos, fetchProductos, agregarProducto, eliminarProducto, actualizarCantidadProducto } = useContext(MobiliarioContext) || {};
  const [modalAgregarVisible, setModalAgregarVisible] = useState(false);
  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [nuevoProducto, setNuevoProducto] = useState('');
  const [productoEliminar, setProductoEliminar] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => { fetchProductos && fetchProductos(); }, []);

  const onAgregarProducto = async () => {
    if (!nuevoProducto.trim()) { Alert.alert('Error','El nombre no puede estar vacío'); return; }
    const ok = await agregarProducto(nuevoProducto.trim(), 0);
    if (ok) {
      setNuevoProducto('');
      setModalAgregarVisible(false);
      Alert.alert('Éxito','Producto agregado correctamente');
    } else Alert.alert('Error','No se pudo agregar el producto');
  };

  const onEliminarProducto = async () => {
    const p = (productos || []).find(x => x.nombre.toLowerCase() === productoEliminar.toLowerCase().trim());
    if (!p) { Alert.alert('Error','No se encontró el producto'); return; }
    await eliminarProducto(p.id_producto);
    setProductoEliminar('');
    setModalEliminarVisible(false);
    Alert.alert('Éxito','Producto eliminado correctamente');
  };

  const onCambiarCantidad = async (id, valor) => {
    // valor en la app como string, intentar convertir a número
    const num = parseFloat(valor || 0);
    if (isNaN(num)) return;
    await actualizarCantidadProducto(id, num);
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/azul.png')} style={styles.globoAzul} />
      <Image source={require('../assets/rojo.png')} style={styles.globoRojo} />

      <View style={styles.header}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <Text style={styles.headerText}>SaynaApp</Text>
      </View>

      <View style={styles.opcionesContainer}>
        <TouchableOpacity style={styles.botonOpcion} onPress={() => setModalAgregarVisible(true)}>
          <Text style={styles.textoBotonOpcion}>Agregar Producto +</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonOpcion} onPress={() => setModalEliminarVisible(true)}>
          <Text style={styles.textoBotonOpcion}>Eliminar Producto</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.listaProductos}>
        {(!productos || productos.length === 0) && <Text style={{ margin: 10 }}>No hay productos agregados</Text>}
        {(productos || []).map(item => (
          <View key={item.id_producto} style={styles.itemBox}>
            <Text style={styles.itemNombre}>{item.nombre}</Text>
            <TextInput
              style={styles.inputCantidad}
              placeholder="0"
              keyboardType="numeric"
              value={String(item.cantidad)}
              onChangeText={(valor) => onCambiarCantidad(item.id_producto, valor)}
            />
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.menuBtn} onPress={() => setMenuVisible(!menuVisible)}>
        <Text style={styles.menuTexto}>{menuVisible ? '✕' : '☰'}</Text>
      </TouchableOpacity>

      {menuVisible && (
        <View style={styles.menuDesplegable}>
          <Text style={styles.menuTitulo}>Menú Principal</Text>
          
          {/* Nueva opción: Menú Principal */}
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
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => {
              setMenuVisible(false);
              navigation.navigate('Mobiliario');
            }}
          >
            <Entypo name="shop" size={20} color="#6A1B9A" />
            <Text style={styles.menuTextoItem}>Mobiliario</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.menuItem, styles.menuItemActivo]}>
            <MaterialIcons name="inventory" size={20} color="#6A1B9A" />
            <Text style={[styles.menuTextoItem, styles.menuTextoItemActivo]}>Productos</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal agregar */}
      <Modal visible={modalAgregarVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>➕ Agregar Nuevo Producto</Text>
            <TextInput style={styles.input} placeholder="Nombre del producto" placeholderTextColor="#888" value={nuevoProducto} onChangeText={setNuevoProducto} />
            <View style={styles.botonesModalContainer}>
              <TouchableOpacity style={styles.btnGuardar} onPress={onAgregarProducto}>
                <Text style={styles.btnTexto}>✅ Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalAgregarVisible(false)}>
                <Text style={styles.btnTexto}>❌ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal eliminar */}
      <Modal visible={modalEliminarVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>🗑️ Eliminar Producto</Text>
            <Text style={styles.modalSubtitulo}>Ingresa el nombre exacto del producto a eliminar:</Text>
            <TextInput style={styles.input} placeholder="Ej: refrescos" placeholderTextColor="#888" value={productoEliminar} onChangeText={setProductoEliminar} />
            <View style={styles.botonesModalContainer}>
              <TouchableOpacity style={styles.btnEliminar} onPress={onEliminarProducto}>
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
  headerText: { fontWeight: '800', fontSize: 22, color: '#6A1B9A' },
  opcionesContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 15, paddingHorizontal: 10 },
  botonOpcion: { backgroundColor: '#BA68C8', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 25 },
  textoBotonOpcion: { fontWeight: '700', fontSize: 16, color: '#FFFFFF', textAlign: 'center' },
  listaProductos: { flex: 1, marginTop: 10, paddingHorizontal: 15 },
  itemBox: { backgroundColor:'#E1BEE7', padding:15, borderRadius:20, marginBottom:12, flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  itemNombre: { fontWeight:'600', fontSize:16, color:'#4A148C' },
  inputCantidad: { backgroundColor:'#FFF', borderWidth:1, borderColor:'#BA68C8', borderRadius:10, padding:8, width:70, textAlign:'center' },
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
  modalContent: { backgroundColor:'#FFF8F8', borderRadius:20, padding:25 },
  modalTitulo: { fontSize:20, fontWeight:'800', marginBottom:15, color:'#6A1B9A', textAlign:'center' },
  modalSubtitulo: { fontSize:14, color:'#666', marginBottom:15, textAlign:'center' },
  input: { borderBottomWidth:2, borderColor:'#BA68C8', marginBottom:15, padding:12, fontSize:16 },
  botonesModalContainer: { flexDirection:'row', justifyContent:'space-between', marginTop:10 },
  btnGuardar: { backgroundColor:'#4CAF50', padding:12, borderRadius:15, flex:1, marginRight:10 },
  btnEliminar: { backgroundColor:'#F44336', padding:12, borderRadius:15, flex:1, marginRight:10 },
  btnCancelar: { backgroundColor:'#9E9E9E', padding:12, borderRadius:15, flex:1 },
  btnTexto: { color:'#fff', textAlign:'center', fontWeight:'700', fontSize:15 },
});

export default ProductosScreen;