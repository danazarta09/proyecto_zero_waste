import React, { useState, useEffect, useRef } from 'react';

const RecoMap = () => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [trucks, setTrucks] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  // Datos simulados de camiones - Ubicaciones específicas de Bogotá
  const [trucksData, setTtrucksData] = useState([
    {
      id: 'CAM-001',
      driver: 'Carlos Mendoza',
      zone: 'Chapinero',
      status: 'active',
      lat: 4.6097,
      speed: 25,
      nextStop: 'Zona Rosa',
      eta: '8 minutos',
      collected: 75
    },
    {
      id: 'CAM-002',
      driver: 'Ana Rodríguez',
      zone: 'La Candelaria',
      status: 'active',
      lat: 4.5981,
      speed: 15,
      nextStop: 'Plaza Bolívar',
      eta: '12 minutos',
      collected: 60
    },
    {
      id: 'CAM-003',
      driver: 'Miguel Torres',
      zone: 'Ciudad Bolívar',
      status: 'break',
      lat: 4.5709,
      speed: 0,
      nextStop: 'En descanso',
      eta: '25 minutos',
      collected: 45
    },
    {
      id: 'CAM-004',
      driver: 'Laura Gómez',
      zone: 'Usaquén',
      status: 'active',
      lat: 4.6951,
      speed: 30,
      nextStop: 'Centro Comercial Unicentro',
      eta: '5 minutos',
      collected: 90
    },
    {
      id: 'CAM-005',
      driver: 'Roberto Silva',
      zone: 'Kennedy',
      status: 'maintenance',
      lat: 4.6158,
      speed: 0,
      nextStop: 'Taller mecánico',
      eta: '2 horas',
      collected: 20
    },
    {
      id: 'CAM-006',
      driver: 'Patricia Morales',
      zone: 'Suba',
      status: 'active',
      lat: 4.7310,
      speed: 20,
      nextStop: 'Centro Suba',
      eta: '15 minutos',
      collected: 55
    },
    {
      id: 'CAM-007',
      driver: 'Andrés Castro',
      zone: 'Engativá',
      status: 'active',
      lat: 4.6867,
      speed: 35,
      nextStop: 'Plaza de las Américas',
      eta: '7 minutos',
      collected: 80
    },
    {
      id: 'CAM-008',
      driver: 'Sandra López',
      zone: 'Bosa',
      status: 'break',
      lat: 4.5586,
      speed: 0,
      nextStop: 'Almorzando',
      eta: '30 minutos',
      collected: 65
    }
  ]);

  // Función para mostrar notificaciones
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // Obtener color según estado
  const getStatusColor = (status) => {
    switch(status) {
      case 'active': return '#4CAF50';
      case 'break': return '#FF9800';
      case 'maintenance': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  // Crear icono de camión
  const createTruckIcon = (color) => {
    if (!window.L) return null;
    return window.L.divIcon({
      className: 'truck-icon',
      html: `<div style="
        background: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 3px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
      ">🚛</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  };

  // Crear contenido del popup
  const createPopupContent = (truck) => {
    const statusText = {
      'active': 'Recolectando',
      'break': 'En descanso',
      'maintenance': 'Mantenimiento'
    };
    
    return `
      <div style="font-family: Arial; min-width: 200px;">
        <h3 style="margin: 0 0 10px 0; color: #2E7D32;">🚛 ${truck.id}</h3>
        <p><strong>Conductor:</strong> ${truck.driver}</p>
        <p><strong>Zona:</strong> ${truck.zone}</p>
        <p><strong>Estado:</strong> ${statusText[truck.status]}</p>
        <p><strong>Velocidad:</strong> ${truck.speed} km/h</p>
        <p><strong>Próxima parada:</strong> ${truck.nextStop}</p>
        <p><strong>ETA:</strong> ${truck.eta}</p>
        <p><strong>Recolección:</strong> ${truck.collected}%</p>
        <div style="margin-top: 10px; padding: 8px; background: #E8F5E8; border-radius: 5px;">
          <strong style="color: #2E7D32;">Estado de llegada a tu zona</strong>
        </div>
      </div>
    `;
  };

  // Inicializar mapa centrado en Bogotá
  const initMap = () => {
    if (!window.L || !mapRef.current) return;

    // Centrar específicamente en Bogotá con límites
    const newMap = window.L.map(mapRef.current, {
      center: [4.6097, -74.0817], // Centro de Bogotá
      zoom: 11,
      minZoom: 10, // Zoom mínimo para mantener focus en Bogotá
      maxZoom: 18,
      maxBounds: [
        [4.3, -74.35], // Esquina suroeste
        [4.9, -73.9]   // Esquina noreste
      ],
      maxBoundsViscosity: 1.0 // Previene que se salga de los límites
    });
    
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors | Zona: Bogotá D.C.',
      maxZoom: 18
    }).addTo(newMap);
    
    setMap(newMap);
    return newMap;
  };

  // Cargar camiones en el mapa
  const loadTrucks = (mapInstance) => {
    if (!mapInstance || !window.L) return;

    const newTrucks = {};
    
    trucksData.forEach(truck => {
      const color = getStatusColor(truck.status);
      const icon = createTruckIcon(color);
      
      if (icon) {
        const marker = window.L.marker([truck.lat, truck.lng], { icon: icon })
          .addTo(mapInstance)
          .bindPopup(createPopupContent(truck));
        
        newTrucks[truck.id] = {
          marker: marker,
          data: truck
        };
        
        marker.on('click', () => selectTruck(truck.id));
      }
    });
    
    setTrucks(newTrucks);
  };

  // Seleccionar camión
  const selectTruck = (truckId) => {
    setSelectedTruck(truckId);
    const truck = trucks[truckId];
    
    if (truck && map) {
      map.setView([truck.data.lat, truck.data.lng], 15);
      truck.marker.openPopup();
    }
    
    showNotification(`Camión ${truckId} seleccionado`);
  };

  // Calcular distancia entre dos puntos
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
             Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
             Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Encontrar camión más cercano
  const findNearestTruck = (userLat, userLng) => {
    let nearestTruck = null;
    let minDistance = Infinity;
    
    trucksData.forEach(truck => {
      if (truck.status === 'active') {
        const distance = calculateDistance(userLat, userLng, truck.lat, truck.lng);
        if (distance < minDistance) {
          minDistance = distance;
          nearestTruck = truck;
        }
      }
    });
    
    if (nearestTruck) {
      showNotification(`El camión más cercano es ${nearestTruck.id} - ETA: ${nearestTruck.eta}`);
      selectTruck(nearestTruck.id);
    }
  };

  // Encontrar mi ubicación
  const findMyLocation = () => {
    if (!navigator.geolocation) {
      showNotification('Tu navegador no soporta geolocalización', 'error');
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      function(position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        if (userLocation && map) {
          map.removeLayer(userLocation);
        }
        
        if (window.L && map) {
          const userIcon = window.L.divIcon({
            className: 'user-location',
            html: '<div style="background: #2196F3; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });
          
          const newUserLocation = window.L.marker([lat, lng], { icon: userIcon })
            .addTo(map)
            .bindPopup('📍 Tu ubicación actual');
          
          setUserLocation(newUserLocation);
          map.setView([lat, lng], 16);
          
          findNearestTruck(lat, lng);
          showNotification('¡Ubicación encontrada!');
        }
      },
      function(error) {
        showNotification('Error al obtener ubicación', 'error');
      }
    );
  };

  // Actualizar posiciones de camiones
  const updateTruckPositions = () => {
    setTrucksData(prevData => {
      const newData = prevData.map(truck => {
        if (truck.status === 'active') {
          return {
            ...truck,
            lat: truck.lat + (Math.random() - 0.5) * 0.001,
            lng: truck.lng + (Math.random() - 0.5) * 0.001
          };
        }
        return truck;
      });

      // Actualizar marcadores
      Object.keys(trucks).forEach(truckId => {
        const updatedTruck = newData.find(t => t.id === truckId);
        if (updatedTruck && trucks[truckId]) {
          trucks[truckId].marker.setLatLng([updatedTruck.lat, updatedTruck.lng]);
          trucks[truckId].marker.setPopupContent(createPopupContent(updatedTruck));
        }
      });

      return newData;
    });
  };

  // Toggle auto-actualización
  const toggleAutoUpdate = () => {
    setAutoUpdate(!autoUpdate);
    showNotification(`Auto-actualización ${!autoUpdate ? 'activada' : 'desactivada'}`);
  };

  // Efectos
  useEffect(() => {
    // Cargar Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.min.css';
    document.head.appendChild(link);

    // Cargar Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.min.js';
    script.onload = () => {
      setTimeout(() => {
        const mapInstance = initMap();
        if (mapInstance) {
          loadTrucks(mapInstance);
          showNotification('Sistema iniciado - Rastreando camiones en tiempo real');
        }
      }, 100);
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    let interval;
    if (autoUpdate) {
      interval = setInterval(updateTruckPositions, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoUpdate, trucks]);

  // Componente TruckItem
  const TruckItem = ({ truck }) => {
    const statusText = {
      'active': 'Activo',
      'break': 'Descanso',
      'maintenance': 'Mantenimiento'
    };
    
    const statusClass = {
      'active': 'status-active',
      'break': 'status-break',
      'maintenance': 'status-maintenance'
    };

    return (
      <div 
        className={`truck-item ${selectedTruck === truck.id ? 'active' : ''}`}
        onClick={() => selectTruck(truck.id)}
      >
        <div className="truck-header">
          <div className="truck-id">🚛 {truck.id}</div>
          <div className={`truck-status ${statusClass[truck.status]}`}>
            {statusText[truck.status]}
          </div>
        </div>
        <div className="truck-info">
          <strong>Zona:</strong> {truck.zone}<br/>
          <strong>Conductor:</strong> {truck.driver}<br/>
          <strong>Velocidad:</strong> {truck.speed} km/h<br/>
          <strong>Próxima:</strong> {truck.nextStop}
        </div>
        <div className="eta">
          ⏱️ Llegada estimada: {truck.eta}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-400">
    

      // Header */
      <div className="bg-black bg-opacity-80 text-white py-5 text-center shadow-xl">
        <h1 className="text-4xl font-bold mb-2 text-shadow">🚛 RecoMap - Rastreo de Basura Bogotá</h1>
        <p className="text-lg opacity-90">Seguimiento en tiempo real de camiones recolectores en Bogotá D.C.</p>
      </div>

      {/* Container */}
      <div className="max-w-7xl mx-auto p-5">
        <div className="grid lg:grid-cols-[1fr_350px] gap-5 mb-5">
          {/* Mapa */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
            <div ref={mapRef} className="h-96 lg:h-[600px] w-full"></div>
          </div>

          {/* Controles */}
          <div className="bg-white bg-opacity-95 p-5 rounded-2xl h-fit shadow-xl backdrop-blur">
            <button 
              className="w-full mb-3 py-3 px-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition-all"
              onClick={findMyLocation}
            >
              📍 Mi Ubicación
            </button>
            
            <button 
              className="w-full mb-5 py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition-all"
              onClick={toggleAutoUpdate}
            >
              🔄 Auto-actualizar: {autoUpdate ? 'ON' : 'OFF'}
            </button>

            {/* Lista de camiones */}
            <div className="mb-5">
              <h3 className="text-green-700 font-bold text-lg mb-4">🚛 Camiones Activos</h3>
              <div>
                {trucksData.map(truck => (
                  <TruckItem key={truck.id} truck={truck} />
                ))}
              </div>
            </div>

            {/* Leyenda */}
            <div className="bg-white p-4 rounded-lg shadow-lg">
              <h3 className="text-green-700 font-bold mb-3">Leyenda</h3>
              <div className="space-y-2">
                <div className="flex items-center">
                  <div className="legend-icon" style={{background: '#4CAF50'}}></div>
                  <span>Recolectando</span>
                </div>
                <div className="flex items-center">
                  <div className="legend-icon" style={{background: '#FF9800'}}></div>
                  <span>En descanso</span>
                </div>
                <div className="flex items-center">
                  <div className="legend-icon" style={{background: '#F44336'}}></div>
                  <span>Mantenimiento</span>
                </div>
                <div className="flex items-center">
                  <div className="legend-icon" style={{background: '#2196F3'}}></div>
                  <span>Tu ubicación</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notificación */}
      <div className={`fixed top-5 right-5 bg-green-500 text-white px-5 py-4 rounded-lg shadow-lg z-50 transition-transform duration-300 ${
        notification.show ? 'translate-x-0' : 'translate-x-full'
      } ${notification.type === 'error' ? 'bg-red-500' : 'bg-green-500'}`}>
        {notification.message}
      </div>
    </div>
  );
};

export default RecoMap;