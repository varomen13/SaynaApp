// screens/EventosScreen.js
import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, Modal, Alert, ScrollView } from 'react-native';
import { Ionicons, MaterialIcons, Entypo } from '@expo/vector-icons';
import { MobiliarioContext } from '../context/MobiliarioContext';
import { Calendar } from 'react-native-calendars';

const EventosScreen = ({ navigation }) => {
  const { eventos, agregarEvento, eliminarEvento, marcarEventoCompletado } = useContext(MobiliarioContext);

  const [modalAgregarVisible, setModalAgregarVisible] = useState(false);
  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [modalEventoVisible, setModalEventoVisible] = useState(false);

  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [direccion, setDireccion] = useState('');
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [eventoEliminar, setEventoEliminar] = useState('');
  const [markedDates, setMarkedDates] = useState({});

  // Actualiza los marcadores del calendario según el estado de cada evento
  useEffect(() => {
  const marks = {};
  (eventos || []).forEach(ev => {
    // ev.fechaISO debe existir; si no, intentar calcular desde ev.fecha
    let key = ev.fechaISO;
    if (!key && ev.fecha) {
      const parts = ev.fecha.split('/');
      if (parts.length === 3) {
        key = `${parts[2]}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}`;
      }
    }

    if (key) {
      marks[key] = {
        marked: true,
        dotColor: ev.estado === 'completado' ? '#4CAF50' : '#6A1B9A',
        selected: true,
        selectedColor: ev.estado === 'completado' ? '#A5D6A7' : '#BA68C8'
      };
    }
  });

  
  setMarkedDates(marks);
}, [eventos]);


  const handleFechaChange = (text) => {
    let formattedText = text.replace(/[^0-9]/g, '');
    if (formattedText.length > 8) formattedText = formattedText.slice(0, 8);
    if (formattedText.length >= 5) formattedText = formattedText.replace(/(\d{2})(\d{2})(\d{0,4})/, '$1/$2/$3');
    else if (formattedText.length >= 3) formattedText = formattedText.replace(/(\d{2})(\d{0,2})/, '$1/$2');
    setFecha(formattedText);
  };

  const handleHoraChange = (text) => {
    let formattedText = text.replace(/[^0-9]/g, '');
    if (formattedText.length > 4) formattedText = formattedText.slice(0, 4);
    if (formattedText.length >= 3) formattedText = formattedText.replace(/(\d{2})(\d{0,2})/, '$1:$2');
    setHora(formattedText);
  };

  const agregarNuevoEvento = async () => {
    if (!nombre.trim() || !fecha.trim() || !hora.trim() || !direccion.trim()) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    const ok = await agregarEvento(nombre, fecha, hora, direccion);
    if (ok) {
      setNombre(''); setFecha(''); setHora(''); setDireccion('');
      setModalAgregarVisible(false);
      Alert.alert('Éxito', 'Evento agregado correctamente');
    } else {
      Alert.alert('Error', 'No se pudo agregar el evento');
    }
  };

  const eliminarEventoPorNumero = async () => {
    const numero = parseInt(eventoEliminar);
    // Filtramos solo eventos pendientes
    const pendientes = (eventos || []).filter(ev => ev.estado === 'pendiente');

    if (isNaN(numero) || numero < 1 || numero > pendientes.length) {
      Alert.alert('Error', 'Número de evento inválido');
      return;
    }

    const eventoId = pendientes[numero - 1].id_evento;
    await eliminarEvento(eventoId); // Esto ya elimina de la BD
    setEventoEliminar('');
    setModalEliminarVisible(false);
    Alert.alert('Éxito', 'Evento eliminado correctamente');
  };


  const onDayPress = (day) => {
    const fechaDDMMYYYY = `${day.day.toString().padStart(2, '0')}/${day.month.toString().padStart(2, '0')}/${day.year}`;
    const ev = (eventos || []).find(e => e.fecha === fechaDDMMYYYY);
    if (ev) {
      setEventoSeleccionado(ev);
      setModalEventoVisible(true);
    } else {
      Alert.alert('No hay evento', 'No hay eventos para ese día');
    }
  };

  const abrirModalMobiliario = (evento) => {
    navigation.navigate('Mobiliario', { eventoId: evento.id_evento });
    setModalEventoVisible(false);
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/globos.png')} style={styles.marcaAgua} />
      <View style={styles.header}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
        <Text style={styles.headerText}>SaynaApp</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.calendarioContainer}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={markedDates}
            theme={{
              selectedDayBackgroundColor: '#BA68C8',
              todayTextColor: '#6A1B9A',
              dotColor: '#6A1B9A',
              arrowColor: '#6A1B9A',
              monthTextColor: '#6A1B9A',
              backgroundColor: 'transparent'
            }}
            style={styles.calendario}
          />
        </View>

        <View style={styles.opcionesContainer}>
          <TouchableOpacity style={styles.botonOpcion} onPress={() => setModalAgregarVisible(true)}>
            <Text style={styles.textoBotonOpcion}>Agendar Evento +</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.botonOpcion} onPress={() => setModalEliminarVisible(true)}>
            <Text style={styles.textoBotonOpcion}>Eliminar Evento</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de eventos pendientes debajo de los botones */}
        {(eventos || []).some(ev => ev.estado === 'pendiente') && (
          <View style={styles.listaPendientesContainer}>
            <Text style={styles.tituloPendientes}>📅 Eventos Pendientes</Text>
            {(eventos || [])
              .filter(ev => ev.estado === 'pendiente')
              .map((ev, index) => (
                <TouchableOpacity
                  key={ev.id_evento || index}
                  style={styles.eventoPendienteItem}
                  onPress={() => {
                    setEventoSeleccionado(ev);
                    setModalEventoVisible(true);
                  }}
                >
                  <Text style={styles.eventoPendienteTexto}>
                    {`Evento ${index + 1}: ${ev.cliente} - ${ev.fecha} (${ev.hora})`}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
        )}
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
          
          <TouchableOpacity style={[styles.menuItem, styles.menuItemActivo]}>
            <Ionicons name="calendar" size={20} color="#6A1B9A" />
            <Text style={[styles.menuTextoItem, styles.menuTextoItemActivo]}>Eventos</Text>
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
      <Modal visible={modalAgregarVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>➕ Agregar Nuevo Evento</Text>
            <TextInput style={styles.input} placeholder="Nombre del cliente" placeholderTextColor="#888" value={nombre} onChangeText={setNombre} />
            <TextInput style={styles.input} placeholder="DD/MM/YYYY" placeholderTextColor="#888" value={fecha} onChangeText={handleFechaChange} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="HH:MM" placeholderTextColor="#888" value={hora} onChangeText={handleHoraChange} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Dirección" placeholderTextColor="#888" value={direccion} onChangeText={setDireccion} />
            <View style={styles.botonesModalContainer}>
              <TouchableOpacity style={styles.btnGuardar} onPress={agregarNuevoEvento}>
                <Text style={styles.btnTexto}>✅ Guardar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalAgregarVisible(false)}>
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
            <Text style={styles.modalTitulo}>🗑️ Eliminar Evento</Text>
            <Text style={styles.modalSubtitulo}>Ingresa el número del evento a eliminar:</Text>
            <TextInput style={styles.input} placeholder="Número de evento" placeholderTextColor="#888" value={eventoEliminar} onChangeText={setEventoEliminar} keyboardType="numeric" />
            <View style={styles.botonesModalContainer}>
              <TouchableOpacity style={styles.btnEliminar} onPress={eliminarEventoPorNumero}>
                <Text style={styles.btnTexto}>🗑️ Eliminar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalEliminarVisible(false)}>
                <Text style={styles.btnTexto}>❌ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Detalles Evento */}
      <Modal visible={modalEventoVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>📌 Detalles del Evento</Text>

            {eventoSeleccionado && (
              <>
                <TouchableOpacity
                  style={styles.cerrarModalBtn}
                  onPress={() => setModalEventoVisible(false)}
                >
                  <Text style={styles.cerrarModalTexto}>✕</Text>
                </TouchableOpacity>

                <Text style={styles.eventoTexto}>
                  {`Evento ${(eventos || []).findIndex(e => e.id_evento === eventoSeleccionado.id_evento) + 1}`}
                </Text>
                <Text style={styles.eventoTexto}>Cliente: {eventoSeleccionado.cliente}</Text>
                <Text style={styles.eventoTexto}>Fecha: {eventoSeleccionado.fecha}</Text>
                <Text style={styles.eventoTexto}>Hora: {eventoSeleccionado.hora}</Text>
                <Text style={styles.eventoTexto}>Dirección: {eventoSeleccionado.direccion}</Text>
                <Text style={styles.subtituloMobiliario}>Mobiliario:</Text>
                {(eventoSeleccionado.mobiliario || []).map(item => (
                  <Text key={item.id_mobiliario} style={styles.itemMobiliario}>• {item.nombre}</Text>
                ))}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 }}>
                  <TouchableOpacity
                    style={[styles.botonOpcion, { flex: 1, marginRight: 5 }]}
                    onPress={() => abrirModalMobiliario(eventoSeleccionado)}
                  >
                    <Text style={[styles.textoBotonOpcion, { fontSize: 20 }]}>＋</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btnGuardar, { flex: 1, marginLeft: 5 }]}
                    onPress={async () => {
                      await marcarEventoCompletado(eventoSeleccionado.id_evento);
                      setModalEventoVisible(false);
                      Alert.alert(
                        'Evento completado',
                        `El evento del día ${eventoSeleccionado.fecha} ha sido completado.\n\nActualiza tu inventario de productos.`,
                        [{ text: 'OK', onPress: () => navigation.navigate('Productos') }],
                        { cancelable: false }
                      );
                    }}
                  >
                    <Text style={styles.btnTexto}>✅</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F8' },
  scrollView: { flex: 1, backgroundColor: 'transparent' },
  calendarioContainer: { backgroundColor: 'transparent' },
  calendario: { backgroundColor: 'transparent' },
  header: { backgroundColor: '#FFB6C1', alignItems: 'center', paddingVertical: 15, borderBottomLeftRadius: 25, borderBottomRightRadius: 25, marginTop: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8, zIndex: 2 },
  logo: { width: 70, height: 70, resizeMode: 'contain', marginBottom: 8 },
  headerText: { fontWeight: '800', fontSize: 22, color: '#6A1B9A' },
  opcionesContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 15, paddingHorizontal: 10, zIndex: 2 },
  botonOpcion: { backgroundColor: '#BA68C8', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 25 },
  textoBotonOpcion: { fontWeight: '700', fontSize: 16, color: '#FFFFFF', textAlign: 'center' },
  marcaAgua: { position: 'absolute', top: '50%', left: '50%', width: 400, height: 400, resizeMode: 'contain', opacity: 0.12, transform: [{ translateX: -200 }, { translateY: -200 }], zIndex: -1 },
  menuBtn: { position: 'absolute', bottom: 100, left: 30, backgroundColor: '#FFD700', borderRadius: 30, width: 60, height: 60, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 6, zIndex: 10 },
  menuTexto: { fontSize: 28, fontWeight: 'bold', color: '#6A1B9A' },
  menuDesplegable: { position: 'absolute', bottom: 175, left: 30, backgroundColor: '#FFF8F8', padding: 20, borderRadius: 20, width: 200, borderWidth: 2, borderColor: '#FFD700', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8, zIndex: 10 },
  menuTitulo: { fontSize: 18, fontWeight: '800', marginBottom: 15, color: '#6A1B9A', textAlign: 'center' },
  menuItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 8, borderRadius: 10 },
  menuItemActivo: { backgroundColor: '#F3E5F5' },
  menuTextoItem: { fontSize: 16, fontWeight: '600', marginLeft: 10, color: '#7B1FA2' },
  menuTextoItemActivo: { color: '#4A148C', fontWeight: '700' },
  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)', padding: 25 },
  modalContent: { backgroundColor: '#FFF8F8', borderRadius: 20, padding: 25 },
  modalTitulo: { fontSize: 20, fontWeight: '800', marginBottom: 15, color: '#6A148C', textAlign: 'center' },
  modalSubtitulo: { fontSize: 14, color: '#666', marginBottom: 15, textAlign: 'center' },
  input: { borderBottomWidth: 2, borderColor: '#BA68C8', marginBottom: 15, padding: 12, fontSize: 16 },
  botonesModalContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  btnGuardar: { backgroundColor: '#4CAF50', padding: 12, borderRadius: 15, flex: 1, marginRight: 10 },
  btnEliminar: { backgroundColor: '#F44336', padding: 12, borderRadius: 15, flex: 1, marginRight: 10 },
  btnCancelar: { backgroundColor: '#9E9E9E', padding: 12, borderRadius: 15, flex: 1 },
  btnTexto: { color: '#fff', textAlign: 'center', fontWeight: '700', fontSize: 15 },
  eventoTexto: { fontWeight: '500', fontSize: 15, marginBottom: 5 },
  subtituloMobiliario: { fontWeight: '600', fontSize: 14, marginTop: 5, color: '#4A148C' },
  itemMobiliario: { fontSize: 14, color: '#4A148C', marginLeft: 10 },

  // Lista de eventos pendientes
  listaPendientesContainer: {
    backgroundColor: '#F3E5F5',
    borderRadius: 15,
    marginHorizontal: 15,
    padding: 10,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  tituloPendientes: {
    fontWeight: '800',
    fontSize: 16,
    color: '#6A1B9A',
    marginBottom: 8,
    textAlign: 'center',
  },
  eventoPendienteItem: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#BA68C8',
  },
  eventoPendienteTexto: {
    fontSize: 14,
    color: '#4A148C',
    fontWeight: '500',
  },

  cerrarModalBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#F44336',
    width: 35,
    height: 35,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  cerrarModalTexto: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default EventosScreen;
