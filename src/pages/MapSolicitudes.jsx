import React, { useState, useEffect, useRef } from 'react';

const SecurePrivateRequestsMap = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showError, setShowError] = useState(false);
  const [loginShake, setLoginShake] = useState(false);

  const CORRECT_PASSWORD = 'solicitudes2024';

  const handleLogin = () => {
    if (password === CORRECT_PASSWORD) {
      setIsAuthenticated(true);
      setShowError(false);
    } else {
      setShowError(true);
      setLoginShake(true);
      setPassword('');
      setTimeout(() => setLoginShake(false), 500);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    setShowError(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
        <div 
          className={`bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md ${loginShake ? 'animate-shake' : ''}`}
          style={{
            animation: loginShake ? 'shake 0.5s' : 'none'
          }}
        >
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🔒</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Acceso Seguro</h1>
            <p className="text-gray-600">Sistema de Solicitudes Privadas</p>
          </div>

          <div>
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Código de Seguridad
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Ingresa el código"
                autoFocus
              />
            </div>

            {showError && (
              <div className="mb-4 p-3 bg-red-100 border-2 border-red-400 text-red-700 rounded-lg text-center font-semibold">
                ❌ Código incorrecto. Intenta de nuevo.
              </div>
            )}

            <button
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 rounded-xl hover:shadow-xl hover:scale-105 transition-all"
            >
              🔓 Acceder al Sistema
            </button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Código por defecto: <strong className="text-gray-700">solicitudes2024</strong></p>
          </div>
        </div>

        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-15px); }
            75% { transform: translateX(15px); }
          }
        `}</style>
      </div>
    );
  }

  return <PrivateRequestsMap onLogout={handleLogout} />;
};

const PrivateRequestsMap = ({ onLogout }) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [requests, setRequests] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const [filterStatus, setFilterStatus] = useState('all');

  const [requestsData] = useState([
    {
      id: 'SOL-001',
      client: 'María González',
      zone: 'Chapinero',
      status: 'pending',
      lat: 4.6097,
      lng: -74.0640,
      type: 'residential',
      requestDate: '2025-10-01 08:30',
      scheduledDate: '2025-10-01 14:00',
      priority: 'high',
      volume: '15 m³',
      notes: 'Residuos de construcción'
    },
    {
      id: 'SOL-002',
      client: 'Empresa XYZ S.A.S',
      zone: 'La Candelaria',
      status: 'in-progress',
      lat: 4.5981,
      lng: -74.0758,
      type: 'commercial',
      requestDate: '2025-09-30 15:00',
      scheduledDate: '2025-10-01 10:00',
      priority: 'medium',
      volume: '25 m³',
      notes: 'Residuos industriales reciclables'
    },
    {
      id: 'SOL-003',
      client: 'Pedro Ramírez',
      zone: 'Usaquén',
      status: 'completed',
      lat: 4.6951,
      lng: -74.0309,
      type: 'residential',
      requestDate: '2025-09-29 12:00',
      scheduledDate: '2025-09-30 16:00',
      priority: 'low',
      volume: '8 m³',
      notes: 'Escombros de jardín'
    },
    {
      id: 'SOL-004',
      client: 'Hotel Plaza Central',
      zone: 'Centro',
      status: 'pending',
      lat: 4.6030,
      lng: -74.0720,
      type: 'commercial',
      requestDate: '2025-10-01 09:00',
      scheduledDate: '2025-10-01 18:00',
      priority: 'high',
      volume: '30 m³',
      notes: 'Residuos orgánicos e inorgánicos'
    },
    {
      id: 'SOL-005',
      client: 'Ana Martínez',
      zone: 'Suba',
      status: 'in-progress',
      lat: 4.7310,
      lng: -74.0820,
      type: 'residential',
      requestDate: '2025-10-01 07:00',
      scheduledDate: '2025-10-01 11:00',
      priority: 'medium',
      volume: '12 m³',
      notes: 'Muebles viejos y cartón'
    },
    {
      id: 'SOL-006',
      client: 'Restaurante La Esquina',
      zone: 'Engativá',
      status: 'pending',
      lat: 4.6867,
      lng: -74.1143,
      type: 'commercial',
      requestDate: '2025-10-01 10:30',
      scheduledDate: '2025-10-01 15:00',
      priority: 'high',
      volume: '18 m³',
      notes: 'Residuos orgánicos de cocina'
    },
    {
      id: 'SOL-007',
      client: 'Jorge Vargas',
      zone: 'Kennedy',
      status: 'cancelled',
      lat: 4.6158,
      lng: -74.1470,
      type: 'residential',
      requestDate: '2025-09-28 14:00',
      scheduledDate: '2025-09-30 09:00',
      priority: 'low',
      volume: '5 m³',
      notes: 'Cancelado por cliente'
    },
    {
      id: 'SOL-008',
      client: 'Centro Comercial Andino',
      zone: 'Zona Rosa',
      status: 'in-progress',
      lat: 4.6653,
      lng: -74.0536,
      type: 'commercial',
      requestDate: '2025-10-01 06:00',
      scheduledDate: '2025-10-01 08:00',
      priority: 'high',
      volume: '40 m³',
      notes: 'Recolección diaria programada'
    }
  ]);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return '#FFC107';
      case 'in-progress': return '#2196F3';
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const createRequestIcon = (status, priority) => {
    if (!window.L) return null;
    const color = getStatusColor(status);
    const icon = priority === 'high' ? '⚠️' : priority === 'medium' ? '📦' : '📋';
    
    return window.L.divIcon({
      className: 'request-icon',
      html: `<div style="
        background: ${color};
        width: 35px;
        height: 35px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 3px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
      ">${icon}</div>`,
      iconSize: [35, 35],
      iconAnchor: [17.5, 17.5]
    });
  };

  const createPopupContent = (request) => {
    const statusText = {
      'pending': '⏳ Pendiente',
      'in-progress': '🚛 En Progreso',
      'completed': '✅ Completada',
      'cancelled': '❌ Cancelada'
    };

    const typeText = {
      'residential': '🏠 Residencial',
      'commercial': '🏢 Comercial'
    };

    const priorityText = {
      'high': '🔴 Alta',
      'medium': '🟡 Media',
      'low': '🟢 Baja'
    };
    
    return `
      <div style="font-family: Arial; min-width: 250px;">
        <h3 style="margin: 0 0 10px 0; color: #1976D2;">📍 ${request.id}</h3>
        <p><strong>Cliente:</strong> ${request.client}</p>
        <p><strong>Zona:</strong> ${request.zone}</p>
        <p><strong>Tipo:</strong> ${typeText[request.type]}</p>
        <p><strong>Estado:</strong> ${statusText[request.status]}</p>
        <p><strong>Prioridad:</strong> ${priorityText[request.priority]}</p>
        <p><strong>Volumen:</strong> ${request.volume}</p>
        <p><strong>Fecha solicitud:</strong> ${request.requestDate}</p>
        <p><strong>Fecha programada:</strong> ${request.scheduledDate}</p>
        <div style="margin-top: 10px; padding: 8px; background: #E3F2FD; border-radius: 5px;">
          <strong>Notas:</strong><br/>${request.notes}
        </div>
      </div>
    `;
  };

  const initMap = () => {
    if (!window.L || !mapRef.current) return;

    const newMap = window.L.map(mapRef.current, {
      center: [4.6097, -74.0817],
      zoom: 12,
      minZoom: 10,
      maxZoom: 18,
      maxBounds: [
        [4.3, -74.35],
        [4.9, -73.9]
      ],
      maxBoundsViscosity: 1.0
    });
    
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors | Solicitudes Privadas - Bogotá D.C.',
      maxZoom: 18
    }).addTo(newMap);
    
    setMap(newMap);
    return newMap;
  };

  const loadRequests = (mapInstance) => {
    if (!mapInstance || !window.L) return;

    const newRequests = {};
    
    const filteredData = filterStatus === 'all' 
      ? requestsData 
      : requestsData.filter(req => req.status === filterStatus);
    
    filteredData.forEach(request => {
      const icon = createRequestIcon(request.status, request.priority);
      
      if (icon) {
        const marker = window.L.marker([request.lat, request.lng], { icon: icon })
          .addTo(mapInstance)
          .bindPopup(createPopupContent(request));
        
        newRequests[request.id] = {
          marker: marker,
          data: request
        };
        
        marker.on('click', () => selectRequest(request.id));
      }
    });
    
    setRequests(newRequests);
  };

  const selectRequest = (requestId) => {
    setSelectedRequest(requestId);
    const request = requests[requestId];
    
    if (request && map) {
      map.setView([request.data.lat, request.data.lng], 16);
      request.marker.openPopup();
    }
    
    showNotification(`Solicitud ${requestId} seleccionada`);
  };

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
            html: '<div style="background: #E91E63; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);"></div>',
            iconSize: [22, 22],
            iconAnchor: [11, 11]
          });
          
          const newUserLocation = window.L.marker([lat, lng], { icon: userIcon })
            .addTo(map)
            .bindPopup('📍 Tu ubicación actual');
          
          setUserLocation(newUserLocation);
          map.setView([lat, lng], 15);
          
          showNotification('¡Ubicación encontrada!');
        }
      },
      function(error) {
        showNotification('Error al obtener ubicación', 'error');
      }
    );
  };

  const toggleAutoUpdate = () => {
    setAutoUpdate(!autoUpdate);
    showNotification(`Auto-actualización ${!autoUpdate ? 'activada' : 'desactivada'}`);
  };

  const handleFilterChange = (status) => {
    setFilterStatus(status);
    showNotification(`Filtro aplicado: ${status === 'all' ? 'Todas' : status}`);
  };

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.min.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.min.js';
    script.onload = () => {
      setTimeout(() => {
        const mapInstance = initMap();
        if (mapInstance) {
          loadRequests(mapInstance);
          showNotification('Sistema iniciado - Visualizando solicitudes privadas');
        }
      }, 100);
    };
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(link)) document.head.removeChild(link);
      if (document.head.contains(script)) document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (map) {
      Object.values(requests).forEach(req => {
        map.removeLayer(req.marker);
      });
      loadRequests(map);
    }
  }, [filterStatus]);

  const RequestItem = ({ request }) => {
    const statusText = {
      'pending': 'Pendiente',
      'in-progress': 'En Progreso',
      'completed': 'Completada',
      'cancelled': 'Cancelada'
    };
    
    const statusClass = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };

    const priorityIcon = {
      'high': '🔴',
      'medium': '🟡',
      'low': '🟢'
    };

    return (
      <div 
        className={`p-3 mb-3 rounded-lg cursor-pointer transition-all hover:shadow-md border-2 ${
          selectedRequest === request.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
        }`}
        onClick={() => selectRequest(request.id)}
      >
        <div className="flex justify-between items-start mb-2">
          <div className="font-bold text-gray-800">{priorityIcon[request.priority]} {request.id}</div>
          <div className={`px-2 py-1 rounded text-xs font-semibold ${statusClass[request.status]}`}>
            {statusText[request.status]}
          </div>
        </div>
        <div className="text-sm text-gray-600 space-y-1">
          <div><strong>Cliente:</strong> {request.client}</div>
          <div><strong>Zona:</strong> {request.zone}</div>
          <div><strong>Volumen:</strong> {request.volume}</div>
          <div><strong>Programada:</strong> {request.scheduledDate}</div>
        </div>
      </div>
    );
  };

  const getStatusCount = (status) => {
    return requestsData.filter(req => req.status === status).length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-600">
      <div className="bg-gray-900 text-white py-6 text-center shadow-2xl relative">
        <button
          onClick={onLogout}
          className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold transition-all hover:scale-105"
        >
          🔒 Cerrar Sesión
        </button>
        <h1 className="text-4xl font-bold mb-2">📍 Mapa de Solicitudes Privadas</h1>
        <p className="text-lg opacity-90">Sistema de gestión de recolección privada - Bogotá D.C.</p>
      </div>

      <div className="max-w-7xl mx-auto p-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div className="bg-yellow-500 text-white p-4 rounded-xl shadow-lg text-center">
            <div className="text-3xl font-bold">{getStatusCount('pending')}</div>
            <div className="text-sm">Pendientes</div>
          </div>
          <div className="bg-blue-500 text-white p-4 rounded-xl shadow-lg text-center">
            <div className="text-3xl font-bold">{getStatusCount('in-progress')}</div>
            <div className="text-sm">En Progreso</div>
          </div>
          <div className="bg-green-500 text-white p-4 rounded-xl shadow-lg text-center">
            <div className="text-3xl font-bold">{getStatusCount('completed')}</div>
            <div className="text-sm">Completadas</div>
          </div>
          <div className="bg-red-500 text-white p-4 rounded-xl shadow-lg text-center">
            <div className="text-3xl font-bold">{getStatusCount('cancelled')}</div>
            <div className="text-sm">Canceladas</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-5">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
            <div ref={mapRef} className="h-96 lg:h-[650px] w-full"></div>
          </div>

          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl shadow-xl">
              <h3 className="text-xl font-bold text-gray-800 mb-4">🎛️ Controles</h3>
              
              <button 
                className="w-full mb-3 py-3 px-4 bg-gradient-to-r from-pink-500 to-pink-600 text-white font-bold rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition-all"
                onClick={findMyLocation}
              >
                📍 Mi Ubicación
              </button>
              
              <button 
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition-all"
                onClick={toggleAutoUpdate}
              >
                🔄 Auto-actualizar: {autoUpdate ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-xl">
              <h3 className="text-xl font-bold text-gray-800 mb-4">🔍 Filtrar por Estado</h3>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => handleFilterChange('all')}
                  className={`py-2 px-3 rounded-lg font-semibold transition-all ${
                    filterStatus === 'all' ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Todas
                </button>
                <button 
                  onClick={() => handleFilterChange('pending')}
                  className={`py-2 px-3 rounded-lg font-semibold transition-all ${
                    filterStatus === 'pending' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                  }`}
                >
                  Pendientes
                </button>
                <button 
                  onClick={() => handleFilterChange('in-progress')}
                  className={`py-2 px-3 rounded-lg font-semibold transition-all ${
                    filterStatus === 'in-progress' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                  }`}
                >
                  En Progreso
                </button>
                <button 
                  onClick={() => handleFilterChange('completed')}
                  className={`py-2 px-3 rounded-lg font-semibold transition-all ${
                    filterStatus === 'completed' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-800 hover:bg-green-200'
                  }`}
                >
                  Completadas
                </button>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-xl max-h-[400px] overflow-y-auto">
              <h3 className="text-xl font-bold text-gray-800 mb-4">📋 Solicitudes</h3>
              {requestsData
                .filter(req => filterStatus === 'all' || req.status === filterStatus)
                .map(request => (
                  <RequestItem key={request.id} request={request} />
                ))}
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xl">
              <h3 className="font-bold text-gray-800 mb-3">📌 Leyenda</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <span className="mr-2">⚠️</span>
                  <span>Prioridad Alta</span>
                </div>
                <div className="flex items-center">
                  <span className="mr-2">📦</span>
                  <span>Prioridad Media</span>
                </div>
                <div className="flex items-center">
                  <span className="mr-2">📋</span>
                  <span>Prioridad Baja</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 rounded-full bg-pink-500 mr-2"></div>
                  <span>Tu ubicación</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`fixed top-5 right-5 px-6 py-4 rounded-lg shadow-2xl z-50 transition-transform duration-300 font-semibold ${
        notification.show ? 'translate-x-0' : 'translate-x-full'
      } ${notification.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
        {notification.message}
      </div>
    </div>
  );
};

export default SecurePrivateRequestsMap;