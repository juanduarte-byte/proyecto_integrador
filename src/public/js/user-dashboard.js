// JAMConnect - Dashboard de Usuario Funcional
const API_URL = '/api';
let currentUser = null;
let userProfile = null;

document.addEventListener('DOMContentLoaded', async function() {
    console.log('Dashboard cargando...');
    
    // Verificar autenticación
    const token = localStorage.getItem('token');
    if (!token) {
        console.log('No hay token, redirigiendo a login...');
        window.location.href = 'user-login.html';
        return;
    }

    try {
        // Cargar datos del usuario
        await loadUserData();
        
        // Inicializar UI
        const userNameEl = document.getElementById('userName');
        if (userNameEl && currentUser) {
            userNameEl.textContent = currentUser.nombre || 'Usuario';
        }
        
        // Cargar contenido inicial
        await loadInicioContent();
        
    } catch (error) {
        console.error('Error al cargar dashboard:', error);
        if (error.message.includes('401') || error.message.includes('token')) {
            localStorage.removeItem('token');
            window.location.href = 'user-login.html';
        }
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            window.location.href = 'user-login.html';
        });
    }

    // Tab navigation
    window.showTab = function(tabName) {
        const tab = document.getElementById(`${tabName}-tab`);
        if (tab) {
            const bsTab = new bootstrap.Tab(tab);
            bsTab.show();
        }
    };

    // Tab listeners
    document.querySelectorAll('button[data-bs-toggle="pill"]').forEach(button => {
        button.addEventListener('shown.bs.tab', function (event) {
            const target = event.target.getAttribute('data-bs-target');
            const tabName = target.replace('#', '');
            loadTabContent(tabName);
        });
    });

    function loadTabContent(tabName) {
        switch(tabName) {
            case 'perfil': loadPerfilContent(); break;
            case 'buscar': loadBuscarContent(); break;
            case 'mensajes': loadMensajesContent(); break;
            case 'eventos': loadEventosContent(); break;
            case 'referencias': loadReferenciasContent(); break;
            case 'pagos': loadPagosContent(); break;
        }
    }
});

// Función para hacer peticiones al API
async function fetchAPI(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    };
    
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
}

// Cargar datos del usuario
async function loadUserData() {
    try {
        // Obtener datos del usuario actual
        const userData = await fetchAPI('/auth/me');
        currentUser = userData;
        
        // Obtener perfil del usuario
        if (currentUser.id) {
            try {
                const profileData = await fetchAPI(`/perfiles/usuario/${currentUser.id}`);
                userProfile = profileData;
            } catch (error) {
                console.log('Usuario sin perfil aún');
            }
        }
    } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
        throw error;
    }
}

// INICIO
async function loadInicioContent() {
    const element = document.getElementById('inicioContent');
    if (!element) return;
    
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div></div>';
    
    try {
        // Cargar estadísticas
        const stats = {
            conexiones: 0,
            matches: 0,
            muestras: 0,
            eventos: 0
        };
        
        try {
            const muestras = await fetchAPI('/muestras/mis-muestras');
            stats.muestras = Array.isArray(muestras) ? muestras.length : 0;
        } catch (e) { console.log('Sin muestras'); }
        
        try {
            const eventos = await fetchAPI('/eventos');
            stats.eventos = Array.isArray(eventos) ? eventos.length : 0;
        } catch (e) { console.log('Sin eventos'); }
        
        element.innerHTML = `
            <div class="hero-section">
                <h1>Bienvenido, ${currentUser?.nombre || 'Músico'}!</h1>
                <p>Conecta con músicos, colabora en proyectos y crea música increíble</p>
                <div class="d-flex justify-content-center gap-3 flex-wrap">
                    <button class="btn btn-dark btn-lg" onclick="showTab('buscar')">
                        <i class="bi bi-search me-2"></i>Descubrir Músicos
                    </button>
                    <button class="btn btn-outline-light btn-lg" onclick="showTab('eventos')">
                        <i class="bi bi-calendar-event me-2"></i>Ver Eventos
                    </button>
                </div>
            </div>

            <div class="row g-4 mb-4">
                <div class="col-md-3 col-sm-6">
                    <div class="stat-card">
                        <div class="stat-card-icon"><i class="bi bi-people-fill"></i></div>
                        <div class="stat-card-value">${stats.conexiones}</div>
                        <div class="stat-card-label">Conexiones</div>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6">
                    <div class="stat-card">
                        <div class="stat-card-icon"><i class="bi bi-heart-fill"></i></div>
                        <div class="stat-card-value">${stats.matches}</div>
                        <div class="stat-card-label">Matches</div>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6">
                    <div class="stat-card">
                        <div class="stat-card-icon"><i class="bi bi-music-note-beamed"></i></div>
                        <div class="stat-card-value">${stats.muestras}</div>
                        <div class="stat-card-label">Muestras</div>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6">
                    <div class="stat-card">
                        <div class="stat-card-icon"><i class="bi bi-calendar-check"></i></div>
                        <div class="stat-card-value">${stats.eventos}</div>
                        <div class="stat-card-label">Eventos</div>
                    </div>
                </div>
            </div>

            <div class="row g-4">
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header"><i class="bi bi-activity me-2"></i>Actividad Reciente</div>
                        <div class="card-body">
                            <p class="text-secondary">No hay actividad reciente</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-header"><i class="bi bi-fire me-2"></i>Músicos Sugeridos</div>
                        <div class="card-body">
                            <p class="text-secondary mb-2">Conecta con músicos afines</p>
                            <button class="btn btn-primary w-100" onclick="showTab('buscar')">
                                <i class="bi bi-search me-2"></i>Explorar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        element.innerHTML = '<div class="alert alert-danger">Error al cargar datos</div>';
    }
}

// PERFIL
async function loadPerfilContent() {
    const element = document.getElementById('perfilContent');
    if (!element) return;
    
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div></div>';
    
    try {
        // Cargar instrumentos y géneros del perfil
        let instrumentos = [];
        let generos = [];
        
        if (userProfile) {
            try {
                const instData = await fetchAPI(`/perfiles/${userProfile.id}/instrumentos`);
                instrumentos = Array.isArray(instData) ? instData : [];
            } catch (e) { console.log('Sin instrumentos'); }
            
            try {
                const genData = await fetchAPI(`/perfiles/${userProfile.id}/generos`);
                generos = Array.isArray(genData) ? genData : [];
            } catch (e) { console.log('Sin géneros'); }
        }
        
        const instrumentosHTML = instrumentos.length > 0 
            ? instrumentos.map(i => `<span class="info-badge"><i class="bi bi-music-note me-1"></i> ${i.nombre}</span>`).join('')
            : '<span class="text-secondary">No has agregado instrumentos</span>';
            
        const generosHTML = generos.length > 0
            ? generos.map(g => `<span class="info-badge">${g.nombre}</span>`).join('')
            : '<span class="text-secondary">No has agregado géneros</span>';
        
        // Cargar muestras del usuario
        let muestras = [];
        try {
            const muestrasData = await fetchAPI('/muestras/mis-muestras');
            muestras = Array.isArray(muestrasData) ? muestrasData : [];
        } catch (e) { console.log('Sin muestras'); }
        
        const muestrasHTML = muestras.length > 0 
            ? muestras.map(m => `
                <div class="d-flex align-items-center gap-3 mb-3 p-3" style="background: #2a2a2a; border-radius: 12px;">
                    <div style="width: 48px; height: 48px; background: rgba(0, 150, 136, 0.2); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #009688;">
                        <i class="bi bi-play-fill fs-4"></i>
                    </div>
                    <div class="flex-grow-1">
                        <div class="fw-bold">${m.titulo || 'Sin título'}</div>
                        <small class="text-secondary">${m.duracion || '0:00'} • ${new Date(m.fecha_subida).toLocaleDateString()}</small>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="eliminarMuestra(${m.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            `).join('')
            : '<p class="text-secondary">No has subido muestras de audio aún</p>';
        
        element.innerHTML = `
            <div class="card">
                <div class="profile-header text-center">
                    <div class="profile-avatar"><i class="bi bi-person-fill"></i></div>
                    <div class="profile-name">${currentUser?.nombre || 'Usuario'}</div>
                    <div class="profile-bio">${userProfile?.descripcion_breve || userProfile?.bio || (!userProfile ? '¡Crea tu perfil para conectar con otros músicos!' : 'Completa tu perfil para que otros músicos te conozcan mejor.')}</div>
                    <button class="btn btn-primary mt-3" onclick="toggleEditarPerfil()">
                        <i class="bi bi-${userProfile ? 'pencil' : 'plus-circle'} me-2"></i>${userProfile ? 'Editar' : 'Crear'} Perfil
                    </button>
                </div>
            </div>
            
            <!-- Formulario de edición (oculto por defecto) -->
            <div id="editarPerfilForm" class="card mt-4" style="display: none;">
                <div class="card-header">
                    <i class="bi bi-pencil me-2"></i>Editar Mi Perfil
                </div>
                <div class="card-body">
                    <form id="formEditarPerfil" onsubmit="guardarPerfil(event)">
                        <div class="mb-3">
                            <label class="form-label text-white">Biografía</label>
                            <textarea class="form-control" id="editBio" rows="3" style="background: #2a2a2a; border: 1px solid #333; color: #fff;" placeholder="Cuéntanos sobre ti, tu experiencia musical...">${userProfile?.descripcion_breve || userProfile?.bio || ''}</textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-white">Experiencia (años)</label>
                            <input type="number" class="form-control" id="editExperiencia" value="${userProfile?.experiencia || 0}" min="0" max="99" style="background: #2a2a2a; border: 1px solid #333; color: #fff;" placeholder="¿Cuántos años tocas música?">
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-white">Objetivos</label>
                            <textarea class="form-control" id="editObjetivos" rows="2" style="background: #2a2a2a; border: 1px solid #333; color: #fff;" placeholder="¿Qué buscas en JAMConnect?">${userProfile?.objetivos || ''}</textarea>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="submit" class="btn btn-primary">
                                <i class="bi bi-check-circle me-2"></i>Guardar Cambios
                            </button>
                            <button type="button" class="btn btn-secondary" onclick="toggleEditarPerfil()">
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            
            <div class="row g-4 mt-2">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <i class="bi bi-music-note-list me-2"></i>Mis Instrumentos
                            <button class="btn btn-sm btn-primary float-end" onclick="agregarInstrumento()">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                        <div class="card-body">${instrumentosHTML}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header">
                            <i class="bi bi-disc me-2"></i>Géneros Favoritos
                            <button class="btn btn-sm btn-primary float-end" onclick="agregarGenero()">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                        <div class="card-body">${generosHTML}</div>
                    </div>
                </div>
            </div>
            
            <div class="card mt-4">
                <div class="card-header">
                    <i class="bi bi-info-circle me-2"></i>Sobre Mí
                </div>
                <div class="card-body">
                    <p class="text-secondary mb-3">${userProfile?.bio || 'Completa tu perfil para que otros músicos te conozcan mejor.'}</p>
                    ${userProfile ? `
                        <div class="row">
                            <div class="col-md-4">
                                <strong class="text-primary">Ubicación:</strong>
                                <p class="text-secondary">${userProfile.ubicacion || 'No especificada'}</p>
                            </div>
                            <div class="col-md-4">
                                <strong class="text-primary">Experiencia:</strong>
                                <p class="text-secondary">${userProfile.experiencia || 0} años</p>
                            </div>
                            <div class="col-md-4">
                                <strong class="text-primary">Disponibilidad:</strong>
                                <p class="text-secondary">${userProfile.disponibilidad || 'No especificada'}</p>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="card mt-4">
                <div class="card-header">
                    <i class="bi bi-music-player me-2"></i>Mis Muestras de Audio
                    <button class="btn btn-sm btn-primary float-end" onclick="subirMuestra()">
                        <i class="bi bi-plus-circle me-1"></i>Subir Muestra
                    </button>
                </div>
                <div class="card-body">
                    ${muestrasHTML}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        element.innerHTML = '<div class="alert alert-danger">Error al cargar perfil</div>';
    }
}

// BUSCAR
async function loadBuscarContent() {
    const element = document.getElementById('buscarContent');
    if (!element) return;
    
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div></div>';
    
    try {
        // Cargar usuarios con sus perfiles
        const usuarios = await fetchAPI('/usuarios');
        const usuariosArray = Array.isArray(usuarios) ? usuarios.filter(u => u.id !== currentUser.id) : [];
        
        // Cargar perfiles para cada usuario
        const usuariosConPerfil = await Promise.all(
            usuariosArray.slice(0, 12).map(async (u) => {
                if (!u.id_usuario && !u.id) {
                    return { ...u, perfil: null };
                }
                const userId = u.id_usuario || u.id;
                try {
                    const perfil = await fetchAPI(`/perfiles/usuario/${userId}`);
                    return { ...u, perfil };
                } catch (e) {
                    return { ...u, perfil: null };
                }
            })
        );
        
        const usuariosHTML = usuariosConPerfil.map(u => {
            const iniciales = u.nombre?.substring(0, 2).toUpperCase() || 'U';
            const ubicacion = u.perfil?.ubicacion || 'Ubicación no especificada';
            const bio = u.perfil?.bio || 'Músico en JAMConnect';
            
            return `
            <div class="col-lg-3 col-md-4 col-sm-6">
                <div class="musician-card">
                    <div class="musician-avatar">${iniciales}</div>
                    <div class="musician-name">${u.nombre || 'Usuario'}</div>
                    <div class="musician-instrument"><i class="bi bi-geo-alt me-1"></i>${ubicacion}</div>
                    <div class="musician-genre text-truncate" style="max-width: 100%;">${bio}</div>
                    <div class="mt-3">
                        <button class="btn btn-primary btn-sm w-100" onclick="conectarConUsuario(${u.id})">
                            <i class="bi bi-person-plus me-1"></i>Conectar
                        </button>
                    </div>
                </div>
            </div>
        `}).join('');
        
        element.innerHTML = `
            <h2 class="text-primary mb-4"><i class="bi bi-fire me-2"></i>Descubre Músicos</h2>
            
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <input type="text" class="form-control" id="buscarNombre" placeholder="Buscar por nombre..." style="background: #2a2a2a; border: 1px solid #333; color: #fff;">
                        </div>
                        <div class="col-md-4">
                            <input type="text" class="form-control" id="buscarUbicacion" placeholder="Ubicación..." style="background: #2a2a2a; border: 1px solid #333; color: #fff;">
                        </div>
                        <div class="col-md-2">
                            <button class="btn btn-primary w-100" onclick="buscarMusicos()">
                                <i class="bi bi-search"></i> Buscar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row g-4" id="resultadosMusicos">
                ${usuariosHTML || '<div class="col-12"><p class="text-secondary text-center">No hay músicos disponibles</p></div>'}
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        element.innerHTML = '<div class="alert alert-danger">Error al cargar músicos</div>';
    }
}

window.conectarConUsuario = async function(usuarioId) {
    try {
        await fetchAPI('/usuarios/conectar', {
            method: 'POST',
            body: JSON.stringify({ usuario_id: usuarioId })
        });
        alert('Solicitud de conexión enviada');
    } catch (error) {
        console.error('Error:', error);
        alert('Error al enviar solicitud de conexión');
    }
};

window.buscarMusicos = function() {
    const nombre = document.getElementById('buscarNombre').value;
    const ubicacion = document.getElementById('buscarUbicacion').value;
    
    // Recargar con filtros
    loadBuscarContent();
};

// MENSAJES
async function loadMensajesContent() {
    const element = document.getElementById('mensajesContent');
    if (!element) return;
    
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div></div>';
    
    try {
        const conversaciones = await fetchAPI('/conversaciones');
        const convArray = Array.isArray(conversaciones) ? conversaciones : [];
        
        const mensajesHTML = convArray.length > 0 ? convArray.map(c => {
            const iniciales = c.nombre?.substring(0, 2).toUpperCase() || 'U';
            const fecha = c.fecha ? new Date(c.fecha).toLocaleDateString() : 'Reciente';
            
            return `
            <div class="message-item" onclick="abrirConversacion(${c.id})">
                <div class="message-avatar">${iniciales}</div>
                <div class="message-content">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="message-sender">${c.nombre || 'Usuario'}</div>
                        ${c.no_leidos > 0 ? `<span class="badge bg-primary">${c.no_leidos}</span>` : ''}
                    </div>
                    <div class="message-preview">${c.ultimo_mensaje || 'Sin mensajes'}</div>
                    <div class="message-time">${fecha}</div>
                </div>
            </div>
        `}).join('') : '<div class="p-4 text-center"><p class="text-secondary">No tienes conversaciones aún</p><p class="text-secondary small">Conecta con otros músicos para empezar a chatear</p></div>';
        
        element.innerHTML = `
            <h2 class="text-primary mb-4"><i class="bi bi-chat-dots me-2"></i>Mensajes</h2>
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span><i class="bi bi-inbox me-2"></i>Conversaciones</span>
                    <button class="btn btn-primary btn-sm" onclick="nuevoMensaje()">
                        <i class="bi bi-plus-circle me-1"></i>Nuevo Mensaje
                    </button>
                </div>
                <div class="card-body p-0">${mensajesHTML}</div>
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        element.innerHTML = '<div class="alert alert-danger">Error al cargar mensajes</div>';
    }
}

window.abrirConversacion = function(conversacionId) {
    alert(`Abrir conversación ${conversacionId}. Funcionalidad completa próximamente.`);
};

window.nuevoMensaje = function() {
    alert('Funcionalidad de nuevo mensaje próximamente. Por ahora puedes conectar con músicos desde la pestaña Descubrir.');
};

// EVENTOS
async function loadEventosContent() {
    const element = document.getElementById('eventosContent');
    if (!element) return;
    
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div></div>';
    
    try {
        const eventos = await fetchAPI('/eventos');
        const eventosArray = Array.isArray(eventos) ? eventos : [];
        
        // Filtrar eventos futuros y ordenar por fecha
        const eventosFuturos = eventosArray
            .filter(e => new Date(e.fecha) >= new Date())
            .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
        
        const eventosHTML = eventosFuturos.length > 0 ? eventosFuturos.map(e => {
            const fecha = new Date(e.fecha);
            const dia = fecha.getDate();
            const mes = fecha.toLocaleString('es', {month: 'short'}).toUpperCase();
            const hora = e.hora || fecha.toLocaleTimeString('es', {hour: '2-digit', minute: '2-digit'});
            
            return `
            <div class="event-card">
                <div class="d-flex gap-3 align-items-start">
                    <div class="event-date">
                        <div class="event-date-day">${dia}</div>
                        <div class="event-date-month">${mes}</div>
                    </div>
                    <div class="flex-grow-1">
                        <div class="event-title">${e.nombre || 'Evento'}</div>
                        <div class="event-details mb-2">
                            <div><i class="bi bi-geo-alt"></i> ${e.ubicacion || 'Ubicación por definir'}</div>
                            <div><i class="bi bi-clock"></i> ${hora}</div>
                            ${e.descripcion ? `<div class="mt-2 text-secondary small">${e.descripcion}</div>` : ''}
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="verEvento(${e.id})">
                            <i class="bi bi-eye me-1"></i>Ver Detalles
                        </button>
                    </div>
                </div>
            </div>
        `}).join('') : '<div class="p-4 text-center"><p class="text-secondary">No hay eventos próximos</p><p class="text-secondary small">Crea un evento o espera a que otros músicos organicen jam sessions</p></div>';
        
        element.innerHTML = `
            <h2 class="text-primary mb-4"><i class="bi bi-calendar-event me-2"></i>Eventos & Jam Sessions</h2>
            <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span><i class="bi bi-calendar-plus me-2"></i>Próximos Eventos</span>
                    <button class="btn btn-primary btn-sm" onclick="crearEvento()">
                        <i class="bi bi-plus-circle me-1"></i>Crear Evento
                    </button>
                </div>
                <div class="card-body p-0">${eventosHTML}</div>
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        element.innerHTML = '<div class="alert alert-danger">Error al cargar eventos</div>';
    }
}

window.verEvento = function(eventoId) {
    alert(`Ver detalles del evento ${eventoId}. Funcionalidad completa próximamente.`);
};

window.crearEvento = function() {
    alert('Funcionalidad de crear eventos próximamente. Por ahora puedes usar el panel de administración.');
};

// Funciones auxiliares para el perfil
window.toggleEditarPerfil = function() {
    const form = document.getElementById('editarPerfilForm');
    if (form) {
        form.style.display = form.style.display === 'none' ? 'block' : 'none';
    }
};

window.guardarPerfil = async function(event) {
    event.preventDefault();
    
    const bio = document.getElementById('editBio').value;
    const experiencia = document.getElementById('editExperiencia').value;
    const objetivos = document.getElementById('editObjetivos').value;
    
    if (!bio || bio.trim().length === 0) {
        alert('Por favor escribe una biografía');
        return;
    }
    
    try {
        // Si el usuario no tiene perfil, crearlo primero
        if (!userProfile || !userProfile.id_perfil) {
            console.log('Creando perfil nuevo...');
            const newProfile = await fetchAPI('/perfiles', {
                method: 'POST',
                body: JSON.stringify({
                    id_usuario: currentUser.id || currentUser.id_usuario,
                    descripcion_breve: bio.trim(),
                    experiencia: parseInt(experiencia) || 0,
                    objetivos: objetivos.trim() || '',
                    visibilidad: 'publico'
                })
            });
            
            // Recargar datos del usuario
            await loadUserData();
            alert('¡Perfil creado correctamente! Ahora puedes agregar instrumentos y géneros.');
        } else {
            // Actualizar perfil existente
            await fetchAPI(`/perfiles/${userProfile.id_perfil}`, {
                method: 'PUT',
                body: JSON.stringify({
                    descripcion_breve: bio.trim(),
                    experiencia: parseInt(experiencia) || 0,
                    objetivos: objetivos.trim() || ''
                })
            });
            alert('Perfil actualizado correctamente');
        }
        
        toggleEditarPerfil();
        loadPerfilContent(); // Recargar
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar el perfil. Por favor intenta de nuevo.');
    }
};

window.agregarInstrumento = async function() {
    const nombre = prompt('¿Qué instrumento tocas?');
    if (!nombre || !nombre.trim()) return;
    
    if (!userProfile || !userProfile.id_perfil) {
        alert('Primero debes crear tu perfil');
        return;
    }
    
    try {
        // Primero buscar si el instrumento existe
        let instrumentos = [];
        try {
            instrumentos = await fetchAPI('/instrumentos');
        } catch (e) {
            console.log('Error al cargar instrumentos:', e);
            instrumentos = [];
        }
        
        let instrumento = Array.isArray(instrumentos) 
            ? instrumentos.find(i => i.nombre && i.nombre.toLowerCase() === nombre.trim().toLowerCase())
            : null;
        
        if (!instrumento) {
            // Crear nuevo instrumento
            try {
                const result = await fetchAPI('/instrumentos', {
                    method: 'POST',
                    body: JSON.stringify({ nombre: nombre.trim() })
                });
                instrumento = result;
            } catch (e) {
                console.error('Error al crear instrumento:', e);
                alert('Error al crear el instrumento. Intenta de nuevo.');
                return;
            }
        }
        
        // Asociar al perfil
        const instrumentoId = instrumento.id_instrumento || instrumento.id;
        await fetchAPI(`/perfiles/${userProfile.id_perfil}/instrumentos`, {
            method: 'POST',
            body: JSON.stringify({ instrumento_id: instrumentoId })
        });
        
        alert('Instrumento agregado correctamente');
        loadPerfilContent();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al agregar instrumento. Por favor intenta de nuevo.');
    }
};

window.agregarGenero = async function() {
    const nombre = prompt('¿Qué género musical te gusta?');
    if (!nombre || !nombre.trim()) return;
    
    if (!userProfile || !userProfile.id_perfil) {
        alert('Primero debes crear tu perfil');
        return;
    }
    
    try {
        // Primero buscar si el género existe
        let generos = [];
        try {
            generos = await fetchAPI('/generos');
        } catch (e) {
            console.log('Error al cargar géneros:', e);
            generos = [];
        }
        
        let genero = Array.isArray(generos)
            ? generos.find(g => g.nombre && g.nombre.toLowerCase() === nombre.trim().toLowerCase())
            : null;
        
        if (!genero) {
            // Crear nuevo género
            try {
                const result = await fetchAPI('/generos', {
                    method: 'POST',
                    body: JSON.stringify({ nombre: nombre.trim() })
                });
                genero = result;
            } catch (e) {
                console.error('Error al crear género:', e);
                alert('Error al crear el género. Intenta de nuevo.');
                return;
            }
        }
        
        // Asociar al perfil
        const generoId = genero.id_genero || genero.id;
        await fetchAPI(`/perfiles/${userProfile.id_perfil}/generos`, {
            method: 'POST',
            body: JSON.stringify({ genero_id: generoId })
        });
        
        alert('Género agregado correctamente');
        loadPerfilContent();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al agregar género. Por favor intenta de nuevo.');
    }
};

window.subirMuestra = function() {
    alert('Funcionalidad de subir muestras próximamente. Por ahora puedes usar el panel de administración.');
};

window.eliminarMuestra = async function(id) {
    if (!confirm('¿Estás seguro de eliminar esta muestra?')) return;
    
    try {
        await fetchAPI(`/muestras/${id}`, { method: 'DELETE' });
        alert('Muestra eliminada');
        loadPerfilContent();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar muestra');
    }
};

// REFERENCIAS
async function loadReferenciasContent() {
    const element = document.getElementById('referenciasContent');
    if (!element) return;
    
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary"></div></div>';
    
    try {
        const referencias = await fetchAPI(`/referencias/usuario/${currentUser.id}`);
        const refArray = Array.isArray(referencias) ? referencias : [];
        
        const promedio = refArray.length > 0 
            ? (refArray.reduce((sum, r) => sum + r.calificacion, 0) / refArray.length).toFixed(1)
            : '0.0';
        
        element.innerHTML = `
            <h2 class="text-primary mb-4"><i class="bi bi-star me-2"></i>Referencias & Valoraciones</h2>
            
            <div class="card">
                <div class="card-body text-center">
                    <div style="font-size: 3.5rem; font-weight: 900; color: #009688;">${promedio}</div>
                    <div class="text-secondary mb-2">Valoración General</div>
                    <small class="text-secondary">Basado en ${refArray.length} valoraciones</small>
                </div>
            </div>
            
            <div class="card mt-4">
                <div class="card-header"><i class="bi bi-chat-quote me-2"></i>Comentarios</div>
                <div class="card-body">
                    ${refArray.length > 0 ? '<p class="text-secondary">Comentarios próximamente</p>' : '<p class="text-secondary">Aún no tienes referencias</p>'}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        element.innerHTML = '<div class="alert alert-danger">Error al cargar referencias</div>';
    }
}


// Cargar contenido de Pagos
async function loadPagosContent() {
    const container = document.getElementById('pagosContent');
    if (!container) return;

    try {
        // Cargar el HTML del módulo
        const response = await fetch('modules/pagos.html');
        const html = await response.text();
        container.innerHTML = html;

        // Cargar el script del módulo
        const script = document.createElement('script');
        script.src = 'js/pagos.js';
        script.onload = () => {
            console.log('Módulo de pagos cargado');
            if (window.PagosModule && typeof window.PagosModule.init === 'function') {
                window.PagosModule.init();
            }
        };
        document.body.appendChild(script);
    } catch (error) {
        console.error('Error al cargar módulo de pagos:', error);
        container.innerHTML = `
            <div class="alert alert-danger">
                <i class="bi bi-exclamation-triangle"></i>
                Error al cargar el módulo de pagos
            </div>
        `;
    }
}
