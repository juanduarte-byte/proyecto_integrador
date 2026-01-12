// Módulo de Gestión de Eventos
(function() {
    const token = localStorage.getItem('token');
    const API_URL = '/api/eventos';
    
    let currentPage = 1;
    const itemsPerPage = 10;
    let allEvents = [];
    let filteredEvents = [];
    
    // Elementos del DOM
    const eventsTableBody = document.getElementById('eventsTableBody');
    const eventsPagination = document.getElementById('eventsPagination');
    const searchEventInput = document.getElementById('searchEventInput');
    const eventForm = document.getElementById('eventForm');
    const eventModal = new bootstrap.Modal(document.getElementById('eventModal'));
    const addEventBtn = document.getElementById('addEventBtn');
    
    // Campos del formulario
    const eventIdInput = document.getElementById('eventId');
    const eventTitleInput = document.getElementById('eventTitle');
    const eventDescriptionInput = document.getElementById('eventDescription');
    const eventDateInput = document.getElementById('eventDate');
    const eventLocationInput = document.getElementById('eventLocation');
    const eventOrganizerIdInput = document.getElementById('eventOrganizerId');
    const eventFormMessage = document.getElementById('eventFormMessage');
    
    // Función para limpiar validaciones
    const clearValidations = () => {
        [eventTitleInput, eventDescriptionInput, eventDateInput, eventLocationInput, eventOrganizerIdInput].forEach(input => {
            if (input) {
                input.classList.remove('is-valid', 'is-invalid');
                const feedback = input.nextElementSibling;
                if (feedback && feedback.classList.contains('invalid-feedback')) {
                    feedback.textContent = '';
                }
            }
        });
        if (eventFormMessage) {
            eventFormMessage.classList.add('d-none');
            eventFormMessage.textContent = '';
        }
    };
    
    // Función para mostrar error de validación
    const showValidationError = (input, message) => {
        if (!input) return;
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        const feedback = input.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.textContent = message;
        }
    };
    
    // Función para mostrar éxito de validación
    const showValidationSuccess = (input) => {
        if (!input) return;
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
    };
    
    // Función para mostrar mensaje en el formulario
    const showFormMessage = (message, type = 'success') => {
        if (!eventFormMessage) return;
        eventFormMessage.textContent = message;
        eventFormMessage.className = `alert alert-${type}`;
        eventFormMessage.classList.remove('d-none');
        
        setTimeout(() => {
            eventFormMessage.classList.add('d-none');
        }, 5000);
    };
    
    // Validación en tiempo real - Título
    if (eventTitleInput) {
        eventTitleInput.addEventListener('input', () => {
            const result = Validation.text.validate(eventTitleInput.value, 'Título', 5, 255, true);
            if (eventTitleInput.value.trim() === '') {
                eventTitleInput.classList.remove('is-valid', 'is-invalid');
            } else if (result.valid) {
                showValidationSuccess(eventTitleInput);
            } else {
                showValidationError(eventTitleInput, result.errors[0]);
            }
        });
    }
    
    // Validación en tiempo real - Descripción (opcional)
    if (eventDescriptionInput) {
        eventDescriptionInput.addEventListener('input', () => {
            const value = eventDescriptionInput.value.trim();
            if (value === '') {
                eventDescriptionInput.classList.remove('is-valid', 'is-invalid');
            } else {
                const result = Validation.text.validate(value, 'Descripción', 10, 5000, false);
                if (result.valid) {
                    showValidationSuccess(eventDescriptionInput);
                } else {
                    showValidationError(eventDescriptionInput, result.errors[0]);
                }
            }
        });
    }
    
    // Validación en tiempo real - Fecha
    if (eventDateInput) {
        eventDateInput.addEventListener('input', () => {
            const value = eventDateInput.value;
            if (value === '') {
                eventDateInput.classList.remove('is-valid', 'is-invalid');
            } else {
                const selectedDate = new Date(value);
                const now = new Date();
                
                if (selectedDate <= now) {
                    showValidationError(eventDateInput, 'La fecha del evento debe ser futura');
                } else {
                    showValidationSuccess(eventDateInput);
                }
            }
        });
    }
    
    // Validación en tiempo real - Lugar (opcional)
    if (eventLocationInput) {
        eventLocationInput.addEventListener('input', () => {
            const value = eventLocationInput.value.trim();
            if (value === '') {
                eventLocationInput.classList.remove('is-valid', 'is-invalid');
            } else {
                const result = Validation.text.validate(value, 'Lugar', 3, 255, false);
                if (result.valid) {
                    showValidationSuccess(eventLocationInput);
                } else {
                    showValidationError(eventLocationInput, result.errors[0]);
                }
            }
        });
    }
    
    // Validación en tiempo real - ID Organizador
    if (eventOrganizerIdInput) {
        eventOrganizerIdInput.addEventListener('input', () => {
            const value = eventOrganizerIdInput.value;
            if (value === '') {
                eventOrganizerIdInput.classList.remove('is-valid', 'is-invalid');
            } else {
                const result = Validation.number.validate(value, 'ID Organizador', 1, 999999999, true);
                if (result.valid) {
                    showValidationSuccess(eventOrganizerIdInput);
                } else {
                    showValidationError(eventOrganizerIdInput, result.errors[0]);
                }
            }
        });
    }
    
    // Cargar eventos
    const loadEvents = async () => {
        try {
            const response = await fetch(API_URL, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!response.ok) {
                throw new Error('Error al cargar eventos');
            }
            
            allEvents = await response.json();
            filteredEvents = [...allEvents];
            renderEvents();
        } catch (error) {
            console.error('Error:', error);
            if (eventsTableBody) {
                eventsTableBody.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error al cargar eventos</td></tr>';
            }
        }
    };
    
    // Renderizar eventos
    const renderEvents = () => {
        if (!eventsTableBody) return;
        
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const eventsToShow = filteredEvents.slice(startIndex, endIndex);
        
        if (eventsToShow.length === 0) {
            eventsTableBody.innerHTML = '<tr><td colspan="7" class="text-center">No hay eventos para mostrar</td></tr>';
            return;
        }
        
        eventsTableBody.innerHTML = eventsToShow.map(event => `
            <tr>
                <td>${event.id_evento}</td>
                <td>${event.titulo}</td>
                <td>${event.descripcion ? (event.descripcion.length > 50 ? event.descripcion.substring(0, 50) + '...' : event.descripcion) : 'N/A'}</td>
                <td>${event.fecha_evento ? new Date(event.fecha_evento).toLocaleString() : 'N/A'}</td>
                <td>${event.lugar || 'N/A'}</td>
                <td>${event.id_organizador}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="window.editEvent(${event.id_evento})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="window.deleteEvent(${event.id_evento})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
        renderPagination();
    };
    
    // Renderizar paginación
    const renderPagination = () => {
        if (!eventsPagination) return;
        
        const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
        
        if (totalPages <= 1) {
            eventsPagination.innerHTML = '';
            return;
        }
        
        let paginationHTML = '';
        
        paginationHTML += `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">Anterior</a>
            </li>
        `;
        
        for (let i = 1; i <= totalPages; i++) {
            paginationHTML += `
                <li class="page-item ${currentPage === i ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }
        
        paginationHTML += `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">Siguiente</a>
            </li>
        `;
        
        eventsPagination.innerHTML = paginationHTML;
        
        eventsPagination.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(e.target.dataset.page);
                if (page && page !== currentPage) {
                    currentPage = page;
                    renderEvents();
                }
            });
        });
    };
    
    // Búsqueda
    if (searchEventInput) {
        searchEventInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            filteredEvents = allEvents.filter(event => 
                event.titulo.toLowerCase().includes(searchTerm) ||
                (event.descripcion && event.descripcion.toLowerCase().includes(searchTerm)) ||
                (event.lugar && event.lugar.toLowerCase().includes(searchTerm))
            );
            currentPage = 1;
            renderEvents();
        });
    }
    
    // Agregar evento
    if (addEventBtn) {
        addEventBtn.addEventListener('click', () => {
            clearValidations();
            eventForm.reset();
            if (eventIdInput) eventIdInput.value = '';
            document.getElementById('eventModalLabel').textContent = 'Agregar Evento';
        });
    }
    
    // Editar evento
    window.editEvent = async (id) => {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!response.ok) {
                throw new Error('Error al cargar evento');
            }
            
            const event = await response.json();
            
            clearValidations();
            if (eventIdInput) eventIdInput.value = event.id_evento;
            if (eventTitleInput) eventTitleInput.value = event.titulo;
            if (eventDescriptionInput) eventDescriptionInput.value = event.descripcion || '';
            if (eventDateInput) {
                // Convertir fecha a formato datetime-local
                const date = new Date(event.fecha_evento);
                const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
                eventDateInput.value = localDate.toISOString().slice(0, 16);
            }
            if (eventLocationInput) eventLocationInput.value = event.lugar || '';
            if (eventOrganizerIdInput) eventOrganizerIdInput.value = event.id_organizador;
            
            document.getElementById('eventModalLabel').textContent = 'Editar Evento';
            eventModal.show();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al cargar el evento');
        }
    };
    
    // Eliminar evento
    window.deleteEvent = async (id) => {
        if (!confirm('¿Estás seguro de que deseas eliminar este evento?')) {
            return;
        }
        
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!response.ok) {
                throw new Error('Error al eliminar evento');
            }
            
            await loadEvents();
            alert('Evento eliminado correctamente');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al eliminar el evento');
        }
    };
    
    // Enviar formulario
    if (eventForm) {
        eventForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearValidations();
            
            let hasErrors = false;
            
            // Validar título
            const titleResult = Validation.text.validate(eventTitleInput.value, 'Título', 5, 255, true);
            if (!titleResult.valid) {
                showValidationError(eventTitleInput, titleResult.errors[0]);
                hasErrors = true;
            } else {
                showValidationSuccess(eventTitleInput);
            }
            
            // Validar descripción (opcional)
            const descValue = eventDescriptionInput.value.trim();
            if (descValue !== '') {
                const descResult = Validation.text.validate(descValue, 'Descripción', 10, 5000, false);
                if (!descResult.valid) {
                    showValidationError(eventDescriptionInput, descResult.errors[0]);
                    hasErrors = true;
                } else {
                    showValidationSuccess(eventDescriptionInput);
                }
            }
            
            // Validar fecha
            if (!eventDateInput.value) {
                showValidationError(eventDateInput, 'La fecha del evento es requerida');
                hasErrors = true;
            } else {
                const selectedDate = new Date(eventDateInput.value);
                const now = new Date();
                
                if (selectedDate <= now) {
                    showValidationError(eventDateInput, 'La fecha del evento debe ser futura');
                    hasErrors = true;
                } else {
                    showValidationSuccess(eventDateInput);
                }
            }
            
            // Validar lugar (opcional)
            const locationValue = eventLocationInput.value.trim();
            if (locationValue !== '') {
                const locationResult = Validation.text.validate(locationValue, 'Lugar', 3, 255, false);
                if (!locationResult.valid) {
                    showValidationError(eventLocationInput, locationResult.errors[0]);
                    hasErrors = true;
                } else {
                    showValidationSuccess(eventLocationInput);
                }
            }
            
            // Validar ID organizador
            const organizerResult = Validation.number.validate(eventOrganizerIdInput.value, 'ID Organizador', 1, 999999999, true);
            if (!organizerResult.valid) {
                showValidationError(eventOrganizerIdInput, organizerResult.errors[0]);
                hasErrors = true;
            } else {
                showValidationSuccess(eventOrganizerIdInput);
            }
            
            if (hasErrors) {
                showFormMessage('Por favor, corrige los errores en el formulario', 'warning');
                return;
            }
            
            // Preparar datos
            const eventData = {
                titulo: eventTitleInput.value.trim(),
                descripcion: descValue || null,
                fecha_evento: eventDateInput.value,
                lugar: locationValue || null,
                id_organizador: parseInt(eventOrganizerIdInput.value)
            };
            
            try {
                const isEditing = eventIdInput && eventIdInput.value;
                const url = isEditing ? `${API_URL}/${eventIdInput.value}` : API_URL;
                const method = isEditing ? 'PUT' : 'POST';
                
                const response = await fetch(url, {
                    method,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(eventData)
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.message || 'Error al guardar evento');
                }
                
                showFormMessage(isEditing ? 'Evento actualizado correctamente' : 'Evento creado correctamente', 'success');
                
                setTimeout(() => {
                    eventModal.hide();
                    loadEvents();
                }, 1500);
                
            } catch (error) {
                console.error('Error:', error);
                showFormMessage(error.message || 'Error al guardar el evento', 'danger');
            }
        });
    }
    
    // Inicializar
    loadEvents();
})();
