/**
 * Módulo de Pagos
 * Maneja la interfaz de pagos con PayPal y Mercado Pago
 */

const PagosModule = {
  selectedMethod: null,

  init() {
    console.log('Inicializando módulo de pagos...');
    this.setupEventListeners();
    this.loadPaymentHistory();
  },

  setupEventListeners() {
    // Selección de método de pago
    document.querySelectorAll('.payment-method-card').forEach(card => {
      card.addEventListener('click', (e) => {
        this.selectPaymentMethod(card.dataset.method);
      });
    });

    // Envío de formulario
    const form = document.getElementById('payment-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.processPayment();
      });
    }
  },

  selectPaymentMethod(method) {
    // Remover selección anterior
    document.querySelectorAll('.payment-method-card').forEach(card => {
      card.classList.remove('selected');
    });

    // Seleccionar nuevo método
    const selectedCard = document.querySelector(`[data-method="${method}"]`);
    if (selectedCard) {
      selectedCard.classList.add('selected');
      this.selectedMethod = method;
    }
  },

  async processPayment() {
    const amount = document.getElementById('payment-amount').value;
    const description = document.getElementById('payment-description').value;

    // Validar método de pago seleccionado
    if (!this.selectedMethod) {
      showNotification('Por favor selecciona un método de pago', 'warning');
      return;
    }

    // Validar monto
    if (!amount || parseFloat(amount) <= 0) {
      showNotification('Por favor ingresa un monto válido', 'warning');
      return;
    }

    // Mostrar modal de procesamiento
    this.showProcessingModal();

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/pagos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          monto: parseFloat(amount),
          metodoPago: this.selectedMethod,
          descripcion: description,
          moneda: 'MXN'
        })
      });

      const data = await response.json();

      this.hideProcessingModal();

      if (response.ok) {
        // Redirigir según el método de pago
        if (this.selectedMethod === 'paypal' && data.approvalUrl) {
          showNotification('Redirigiendo a PayPal...', 'info');
          setTimeout(() => {
            window.open(data.approvalUrl, '_blank');
          }, 1000);
        } else if (this.selectedMethod === 'mercadopago' && data.initPoint) {
          showNotification('Redirigiendo a Mercado Pago...', 'info');
          setTimeout(() => {
            window.open(data.initPoint, '_blank');
          }, 1000);
        }

        // Limpiar formulario
        document.getElementById('payment-form').reset();
        this.selectedMethod = null;
        document.querySelectorAll('.payment-method-card').forEach(card => {
          card.classList.remove('selected');
        });

        // Recargar historial
        setTimeout(() => {
          this.loadPaymentHistory();
        }, 2000);

        showNotification('Pago iniciado correctamente', 'success');
      } else {
        showNotification(data.message || 'Error al procesar el pago', 'error');
      }
    } catch (error) {
      this.hideProcessingModal();
      console.error('Error al procesar pago:', error);
      showNotification('Error al procesar el pago', 'error');
    }
  },

  async loadPaymentHistory() {
    const tbody = document.getElementById('payments-table-body');
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/pagos', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar pagos');
      }

      const data = await response.json();
      const pagos = data.pagos || [];

      if (pagos.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center" style="color: #999;">
              <i class="fas fa-inbox"></i> No tienes pagos registrados
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = pagos.map(pago => `
        <tr>
          <td>#${pago.id_pago}</td>
          <td>${this.formatDate(pago.fecha_creacion)}</td>
          <td>${pago.descripcion || 'Sin descripción'}</td>
          <td>${this.formatPaymentMethod(pago.metodo_pago)}</td>
          <td>$${parseFloat(pago.monto).toFixed(2)} ${pago.moneda}</td>
          <td>${this.formatStatus(pago.estado)}</td>
          <td>
            <button class="btn btn-sm btn-info" onclick="PagosModule.viewPaymentDetails(${pago.id_pago})">
              <i class="fas fa-eye"></i>
            </button>
          </td>
        </tr>
      `).join('');
    } catch (error) {
      console.error('Error al cargar historial:', error);
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-danger">
            <i class="fas fa-exclamation-triangle"></i> Error al cargar pagos
          </td>
        </tr>
      `;
    }
  },

  async viewPaymentDetails(paymentId) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/pagos/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar detalles');
      }

      const data = await response.json();
      const pago = data.pago;

      // Mostrar detalles en un modal o alert
      const details = `
Detalles del Pago #${pago.id_pago}

Fecha: ${this.formatDate(pago.fecha_creacion)}
Descripción: ${pago.descripcion || 'Sin descripción'}
Método: ${this.formatPaymentMethod(pago.metodo_pago)}
Monto: $${parseFloat(pago.monto).toFixed(2)} ${pago.moneda}
Estado: ${pago.estado}
${pago.id_transaccion_externa ? `ID Transacción: ${pago.id_transaccion_externa}` : ''}
${pago.id_orden_externa ? `ID Orden: ${pago.id_orden_externa}` : ''}
      `;

      alert(details);
    } catch (error) {
      console.error('Error al ver detalles:', error);
      showNotification('Error al cargar detalles del pago', 'error');
    }
  },

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  formatPaymentMethod(method) {
    const methods = {
      'paypal': '<i class="fab fa-paypal"></i> PayPal',
      'mercadopago': '<i class="fas fa-credit-card"></i> Mercado Pago',
      'tarjeta': '<i class="fas fa-credit-card"></i> Tarjeta',
      'transferencia': '<i class="fas fa-exchange-alt"></i> Transferencia'
    };
    return methods[method] || method;
  },

  formatStatus(status) {
    const statuses = {
      'pendiente': '<span class="badge badge-warning">Pendiente</span>',
      'completado': '<span class="badge badge-success">Completado</span>',
      'fallido': '<span class="badge badge-danger">Fallido</span>',
      'cancelado': '<span class="badge badge-secondary">Cancelado</span>',
      'reembolsado': '<span class="badge badge-info">Reembolsado</span>'
    };
    return statuses[status] || `<span class="badge badge-secondary">${status}</span>`;
  },

  showProcessingModal() {
    const modal = document.getElementById('payment-processing-modal');
    if (modal) {
      modal.style.display = 'flex';
    }
  },

  hideProcessingModal() {
    const modal = document.getElementById('payment-processing-modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }
};

// Inicializar cuando se carga el módulo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => PagosModule.init());
} else {
  PagosModule.init();
}
