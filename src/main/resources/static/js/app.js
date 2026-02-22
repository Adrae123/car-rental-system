// ===== APP.JS - CarRental System =====

// Configuration globale
const CONFIG = {
    API_BASE_URL: window.location.origin + '/api',
    TOAST_DURATION: 3000,
    THEME_COLORS: {
        primary: '#4361ee',
        success: '#38b000',
        warning: '#ff9e00',
        danger: '#e63946'
    }
};

// ===== UTILITIES =====

// Notification Toast
class Toast {
    static show(message, type = 'info') {
        const toastId = 'toast-' + Date.now();
        const icon = {
            success: 'check-circle-fill',
            error: 'exclamation-triangle-fill',
            warning: 'exclamation-circle-fill',
            info: 'info-circle-fill'
        }[type];

        const toastHTML = `
            <div id="${toastId}" class="toast align-items-center text-bg-${type} border-0" role="alert">
                <div class="d-flex">
                    <div class="toast-body">
                        <i class="bi bi-${icon} me-2"></i>
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>
        `;

        // Créer le conteneur de toasts s'il n'existe pas
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            document.body.appendChild(toastContainer);
        }

        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
        
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, {
            delay: CONFIG.TOAST_DURATION
        });
        toast.show();
        
        // Nettoyer après la disparition
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }
}

// Formatters
const Formatters = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(amount);
    },

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('fr-FR');
    },

    formatDateTime(dateString) {
        return new Date(dateString).toLocaleString('fr-FR');
    }
};

// ===== API CLIENT =====

class ApiClient {
    constructor(baseUrl = CONFIG.API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            credentials: 'include'
        };

        try {
            const response = await fetch(url, { ...defaultOptions, ...options });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            if (response.status === 204) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            Toast.show(`Erreur API: ${error.message}`, 'error');
            throw error;
        }
    }

    // Véhicules
    async getVehicles() {
        return this.request('/vehicles');
    }

    async getVehicle(id) {
        return this.request(`/vehicles/${id}`);
    }

    async getAvailableVehicles() {
        return this.request('/vehicles/available');
    }

    async getMostExpensiveVehicle() {
        return this.request('/vehicles/most-expensive');
    }

    async createVehicle(vehicleData) {
        return this.request('/vehicles', {
            method: 'POST',
            body: JSON.stringify(vehicleData)
        });
    }

    async deleteVehicle(id) {
        return this.request(`/vehicles/${id}`, {
            method: 'DELETE'
        });
    }

    // Réservations
    async getBookings() {
        return this.request('/bookings');
    }

    async createBooking(vehicleId, bookingData) {
        return this.request(`/bookings/vehicle/${vehicleId}`, {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async getVehicleBookings(vehicleId) {
        return this.request(`/vehicles/${vehicleId}/bookings`);
    }
}

// ===== UI COMPONENTS =====

class VehicleCard {
    constructor(vehicle) {
        this.vehicle = vehicle;
    }

    render() {
        const isAvailable = this.vehicle.available;
        const statusClass = isAvailable ? 'success' : 'danger';
        const statusText = isAvailable ? 'Disponible' : 'Indisponible';

        return `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card card-hover h-100">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <div>
                            <h5 class="mb-0">${this.vehicle.brand} ${this.vehicle.model}</h5>
                            <small class="text-muted">ID: ${this.vehicle.id}</small>
                        </div>
                        <span class="badge bg-${statusClass}">${statusText}</span>
                    </div>
                    <div class="card-body">
                        <div class="mb-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="text-muted">Prix journalier:</span>
                                <span class="h4 text-primary">${Formatters.formatCurrency(this.vehicle.dailyRate)}</span>
                            </div>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="text-muted">Réservations:</span>
                                <span class="badge bg-secondary">${this.vehicle.bookings?.length || 0}</span>
                            </div>
                        </div>
                        
                        <div class="d-grid gap-2">
                            ${isAvailable ? `
                                <button class="btn btn-primary" onclick="bookVehicle(${this.vehicle.id})">
                                    <i class="bi bi-calendar-plus me-2"></i>
                                    Réserver
                                </button>
                            ` : `
                                <button class="btn btn-secondary" disabled>
                                    <i class="bi bi-x-circle me-2"></i>
                                    Indisponible
                                </button>
                            `}
                            <button class="btn btn-outline-secondary" onclick="viewVehicleDetails(${this.vehicle.id})">
                                <i class="bi bi-info-circle me-2"></i>
                                Détails
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

class BookingTable {
    constructor(bookings) {
        this.bookings = bookings;
    }

    render() {
        if (this.bookings.length === 0) {
            return `
                <div class="alert alert-info">
                    <i class="bi bi-info-circle me-2"></i>
                    Aucune réservation trouvée.
                </div>
            `;
        }

        const rows = this.bookings.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>
                    <strong>${booking.clientName}</strong>
                    <div class="text-muted small">${Formatters.formatDate(booking.bookingDate)}</div>
                </td>
                <td>
                    ${booking.vehicle.brand} ${booking.vehicle.model}
                    <div class="text-muted small">${Formatters.formatCurrency(booking.vehicle.dailyRate)}/jour</div>
                </td>
                <td>${booking.numberOfDays} jours</td>
                <td>
                    <span class="badge bg-success">
                        ${Formatters.formatCurrency(booking.totalPrice)}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="viewBookingDetails(${booking.id})">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead class="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Client</th>
                            <th>Véhicule</th>
                            <th>Durée</th>
                            <th>Total</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </div>
        `;
    }
}

// ===== PAGE SPECIFIC FUNCTIONS =====

// Page d'accueil
function initHomePage() {
    const api = new ApiClient();
    
    // Charger les véhicules disponibles
    api.getAvailableVehicles()
        .then(vehicles => {
            const container = document.getElementById('vehicles-container');
            if (container) {
                container.innerHTML = vehicles.map(vehicle => 
                    new VehicleCard(vehicle).render()
                ).join('');
            }
        })
        .catch(error => {
            console.error('Failed to load vehicles:', error);
        });

    // Initialiser les filtres
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const filter = e.target.dataset.filter;
            filterVehicles(filter);
        });
    });
}

// Page admin
function initAdminPage() {
    updateDashboardStats();
    setupRealTimeUpdates();
}

function updateDashboardStats() {
    const api = new ApiClient();
    
    Promise.all([
        api.getVehicles(),
        api.getBookings()
    ]).then(([vehicles, bookings]) => {
        // Mettre à jour les compteurs
        const totalRevenue = bookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
        
        document.getElementById('total-vehicles')?.textContent = vehicles.length;
        document.getElementById('available-vehicles')?.textContent = 
            vehicles.filter(v => v.available).length;
        document.getElementById('total-bookings')?.textContent = bookings.length;
        document.getElementById('total-revenue')?.textContent = 
            Formatters.formatCurrency(totalRevenue);
    });
}

function setupRealTimeUpdates() {
    // Mettre à jour les stats toutes les 30 secondes
    setInterval(updateDashboardStats, 30000);
    
    // WebSocket pour les mises à jour en temps réel
    if (window.WebSocket) {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        
        try {
            const ws = new WebSocket(wsUrl);
            
            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'update') {
                    Toast.show('Mise à jour des données reçue', 'info');
                    updateDashboardStats();
                }
            };
            
            ws.onerror = (error) => {
                console.warn('WebSocket error:', error);
            };
        } catch (error) {
            console.warn('WebSocket not available:', error);
        }
    }
}

// ===== GLOBAL FUNCTIONS =====

// Réserver un véhicule
function bookVehicle(vehicleId) {
    const modalHTML = `
        <div class="modal fade" id="bookingModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Nouvelle réservation</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="bookingForm">
                            <div class="mb-3">
                                <label class="form-label">Nom du client</label>
                                <input type="text" class="form-control" id="clientName" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Date de début</label>
                                <input type="date" class="form-control" id="bookingDate" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Nombre de jours</label>
                                <input type="number" class="form-control" id="numberOfDays" min="1" max="30" required>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                        <button type="button" class="btn btn-primary" onclick="submitBooking(${vehicleId})">Confirmer</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Ajouter le modal au DOM
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Configurer la date minimale (aujourd'hui)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('bookingDate').min = tomorrow.toISOString().split('T')[0];
    
    // Afficher le modal
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    modal.show();
    
    // Nettoyer après fermeture
    modal._element.addEventListener('hidden.bs.modal', () => {
        modal._element.remove();
    });
}

function submitBooking(vehicleId) {
    const clientName = document.getElementById('clientName').value;
    const bookingDate = document.getElementById('bookingDate').value;
    const numberOfDays = document.getElementById('numberOfDays').value;

    if (!clientName || !bookingDate || !numberOfDays) {
        Toast.show('Veuillez remplir tous les champs', 'warning');
        return;
    }

    const api = new ApiClient();
    const bookingData = { clientName, bookingDate, numberOfDays: parseInt(numberOfDays) };

    api.createBooking(vehicleId, bookingData)
        .then(result => {
            Toast.show('Réservation créée avec succès!', 'success');
            
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
            modal.hide();
            
            // Rafraîchir la page si nécessaire
            if (window.location.pathname.includes('/bookings')) {
                setTimeout(() => location.reload(), 1000);
            }
        })
        .catch(error => {
            Toast.show(`Erreur: ${error.message}`, 'error');
        });
}

// Voir les détails d'un véhicule
function viewVehicleDetails(vehicleId) {
    const api = new ApiClient();
    
    api.getVehicle(vehicleId)
        .then(vehicle => {
            const modalHTML = `
                <div class="modal fade" id="vehicleModal" tabindex="-1">
                    <div class="modal-dialog modal-lg">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">${vehicle.brand} ${vehicle.model}</h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div class="modal-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="card mb-3">
                                            <div class="card-body">
                                                <h6>Informations</h6>
                                                <ul class="list-group list-group-flush">
                                                    <li class="list-group-item d-flex justify-content-between">
                                                        <span>ID:</span>
                                                        <strong>${vehicle.id}</strong>
                                                    </li>
                                                    <li class="list-group-item d-flex justify-content-between">
                                                        <span>Prix journalier:</span>
                                                        <strong class="text-primary">${Formatters.formatCurrency(vehicle.dailyRate)}</strong>
                                                    </li>
                                                    <li class="list-group-item d-flex justify-content-between">
                                                        <span>Statut:</span>
                                                        <span class="badge ${vehicle.available ? 'bg-success' : 'bg-danger'}">
                                                            ${vehicle.available ? 'Disponible' : 'Indisponible'}
                                                        </span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="card">
                                            <div class="card-body">
                                                <h6>Réservations (${vehicle.bookings?.length || 0})</h6>
                                                ${vehicle.bookings && vehicle.bookings.length > 0 ? `
                                                    <div class="table-responsive">
                                                        <table class="table table-sm">
                                                            <thead>
                                                                <tr>
                                                                    <th>Client</th>
                                                                    <th>Date</th>
                                                                    <th>Jours</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                ${vehicle.bookings.map(booking => `
                                                                    <tr>
                                                                        <td>${booking.clientName}</td>
                                                                        <td>${Formatters.formatDate(booking.bookingDate)}</td>
                                                                        <td>${booking.numberOfDays}</td>
                                                                    </tr>
                                                                `).join('')}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                ` : '<p class="text-muted mb-0">Aucune réservation</p>'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fermer</button>
                                ${vehicle.available ? `
                                    <button type="button" class="btn btn-primary" onclick="bookVehicle(${vehicle.id})">
                                        Réserver ce véhicule
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);
            const modal = new bootstrap.Modal(document.getElementById('vehicleModal'));
            modal.show();
            
            modal._element.addEventListener('hidden.bs.modal', () => {
                modal._element.remove();
            });
        })
        .catch(error => {
            Toast.show(`Erreur: ${error.message}`, 'error');
        });
}

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', () => {
    // Initialiser en fonction de la page
    const path = window.location.pathname;
    
    if (path === '/' || path === '/vehicles') {
        initHomePage();
    } else if (path === '/admin') {
        initAdminPage();
    }

    // Initialiser les tooltips Bootstrap
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

    // Initialiser les popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));
});

// ===== GLOBAL EXPORTS =====
window.ApiClient = ApiClient;
window.VehicleCard = VehicleCard;
window.BookingTable = BookingTable;
window.Formatters = Formatters;
window.Toast = Toast;
window.bookVehicle = bookVehicle;
window.viewVehicleDetails = viewVehicleDetails;
window.submitBooking = submitBooking;