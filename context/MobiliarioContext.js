// context/MobiliarioContext.js
import React, { createContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';


export const MobiliarioContext = createContext();

const API_BASE = 'https://sayna-api.onrender.com/api'; // <- cambia a 10.0.2.2 o IP según tu entorno

export const MobiliarioProvider = ({ children }) => {
  const [mobiliario, setMobiliario] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    await Promise.all([fetchMobiliario(), fetchEventos(), fetchProductos()]);
  };

  const fetchMobiliario = async () => {
    try {
      const res = await fetch(`${API_BASE}/mobiliario`);
      const data = await res.json();
      setMobiliario(data);
    } catch (err) { console.error('fetchMobiliario', err); }
  };

  const fetchEventos = async () => {
  try {
    const res = await fetch(`${API_BASE}/eventos`);
    const data = await res.json();

    const converted = data.map(ev => {
      if (!ev.fecha) return ev;

      let raw = ev.fecha.toString();

      // Si viene con hora (ISO): "2025-11-12T00:00:00Z" -> tomar parte de la fecha
      if (raw.includes('T')) {
        raw = raw.split('T')[0]; // "YYYY-MM-DD"
      }

      let year, month, day;

      if (raw.includes('-')) {
        // Formato YYYY-MM-DD (o similar)
        const parts = raw.split('-');
        // Asegurarse de tener al menos 3 partes
        if (parts.length >= 3) {
          year = parts[0];
          month = parts[1].padStart(2, '0');
          day = parts[2].padStart(2, '0');
        }
      } else if (raw.includes('/')) {
        // Formato DD/MM/YYYY
        const parts = raw.split('/');
        if (parts.length === 3) {
          day = parts[0].padStart(2, '0');
          month = parts[1].padStart(2, '0');
          year = parts[2];
        }
      } else {
        // Fallback: tomar todo como YYYYMMDD o similar
        // intentar extraer últimos 8 chars
        const maybe = raw.slice(-8);
        const m = maybe.match(/(\d{4})(\d{2})(\d{2})/);
        if (m) {
          year = m[1];
          month = m[2];
          day = m[3];
        } else {
          // no se pudo parsear -> devolver original
          return { ...ev, fecha: raw };
        }
      }

      const fechaISO = `${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`; // YYYY-MM-DD (para calendario)
      const fecha = `${day.padStart(2,'0')}/${month.padStart(2,'0')}/${year}`;      // DD/MM/YYYY (para UI)

      return { ...ev, fecha, fechaISO };
    });

    setEventos(converted);
  } catch (err) {
    console.error('fetchEventos', err);
  }
};


  const fetchProductos = async () => {
    try {
      const res = await fetch(`${API_BASE}/productos`);
      const data = await res.json();
      setProductos(data);
    } catch (err) { console.error('fetchProductos', err); }
  };

  // Mobiliario
  const agregarItem = async (nuevo) => {
    try {
      const res = await fetch(`${API_BASE}/mobiliario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevo)
      });
      if (!res.ok) return false;
      await fetchMobiliario();
      return true;
    } catch (err) { console.error(err); return false; }
  };

  const eliminarItem = async (nombre) => {
    try {
      const item = mobiliario.find(i => i.nombre.toLowerCase() === nombre.toLowerCase());
      if (!item) return false;
      const res = await fetch(`${API_BASE}/mobiliario/${item.id_mobiliario}`, { method: 'DELETE' });
      if (!res.ok) return false;
      await fetchMobiliario();
      return true;
    } catch (err) { console.error(err); return false; }
  };

  // Eventos
  const agregarEvento = async (cliente, fechaDDMMYYYY, hora, direccion) => {
    try {
      // DD/MM/YYYY -> YYYY-MM-DD
      const parts = fechaDDMMYYYY.split('/');
      const fechaSQL = parts.length === 3 ? `${parts[2]}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}` : fechaDDMMYYYY;
      const payload = { cliente, fecha: fechaSQL, hora, direccion };
      const res = await fetch(`${API_BASE}/eventos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.status === 409) {
        Alert.alert('Conflicto', 'Ya existe un evento agendado a esa fecha y hora.');
        return false;
      }

      if (!res.ok) return false;
      await fetchEventos();
      return true;
    } catch (err) { console.error(err); return false; }
  };

  const eliminarEvento = async (id_evento) => {
    try {
      // 1️⃣ Obtener el evento con su mobiliario
      const resEv = await fetch(`${API_BASE}/eventos/${id_evento}`);
      if (!resEv.ok) throw new Error('No se pudo obtener el evento');
      const ev = await resEv.json();

      // 2️⃣ Cambiar el estado del mobiliario asignado a "disponible"
      for (const m of ev.mobiliario || []) {
        await fetch(`${API_BASE}/mobiliario/${m.id_mobiliario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado: 'disponible' })
        });
      }

      // 3️⃣ Eliminar el evento
      await fetch(`${API_BASE}/eventos/${id_evento}`, { method: 'DELETE' });

      // 4️⃣ Refrescar los datos locales
      await fetchEventos();
      await fetchMobiliario();

      console.log(`✅ Evento ${id_evento} eliminado y mobiliario liberado`);
    } catch (err) {
      console.error('Error en eliminarEvento:', err);
    }
  };


const marcarEventoCompletado = async (id_evento) => {
  try {
    // Primero: marcar el evento como completado en la BD
    const resUpdate = await fetch(`${API_BASE}/eventos/${id_evento}/completar`, {
      method: 'PUT',
    });
    if (!resUpdate.ok) throw new Error('Error al marcar el evento como completado');

    // Luego: liberar mobiliario del evento
    const resEv = await fetch(`${API_BASE}/eventos/${id_evento}`);
    if (!resEv.ok) return;
    const ev = await resEv.json();
    for (const m of ev.mobiliario || []) {
      await fetch(`${API_BASE}/mobiliario/${m.id_mobiliario}/unassign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_evento }),
      });
    }

    // Finalmente: refrescar datos locales
    await fetchEventos();
    await fetchMobiliario();

    console.log(`✅ Evento ${id_evento} marcado como completado y mobiliario liberado`);
  } catch (err) {
    console.error('Error en marcarEventoCompletado:', err);
  }
};


  // asignar/quitar
  const asignarMobiliarioEvento = async (eventoId, id_mobiliario) => {
    try {
      const res = await fetch(`${API_BASE}/eventos/${eventoId}/add-mobiliario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_mobiliario })
      });
      if (!res.ok) throw new Error('Error asignando mobiliario');
      await fetchEventos();
      await fetchMobiliario();
    } catch (err) { console.error(err); }
  };

  const quitarMobiliarioEvento = async (eventoId, id_mobiliario) => {
    try {
      await fetch(`${API_BASE}/eventos/${eventoId}/remove-mobiliario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_mobiliario })
      });
      await fetchEventos();
      await fetchMobiliario();
    } catch (err) { console.error(err); }
  };

  // Productos (CRUD simple)
  const agregarProducto = async (nombre, cantidad = 0) => {
    try {
      const res = await fetch(`${API_BASE}/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, cantidad })
      });
      if (!res.ok) return false;
      await fetchProductos();
      return true;
    } catch (err) { console.error(err); return false; }
  };

  const eliminarProducto = async (id_producto) => {
    try {
      await fetch(`${API_BASE}/productos/${id_producto}`, { method: 'DELETE' });
      await fetchProductos();
    } catch (err) { console.error(err); }
  };

  const actualizarCantidadProducto = async (id_producto, cantidad) => {
    try {
      await fetch(`${API_BASE}/productos/${id_producto}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cantidad })
      });
      await fetchProductos();
    } catch (err) { console.error(err); }
  };

  return (
    <MobiliarioContext.Provider value={{
      mobiliario,
      eventos,
      productos,
      agregarItem,
      eliminarItem,
      agregarEvento,
      eliminarEvento,
      marcarEventoCompletado,
      asignarMobiliarioEvento,
      quitarMobiliarioEvento,
      agregarProducto,
      eliminarProducto,
      actualizarCantidadProducto,
      fetchMobiliario,
      fetchEventos,
      fetchProductos
    }}>
      {children}
    </MobiliarioContext.Provider>
  );
};
