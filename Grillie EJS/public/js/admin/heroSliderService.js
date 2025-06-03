// Socket.IO Service for Hero Slider real-time operations
class HeroSliderService {
    constructor() {
        this.socket = io('http://localhost:3000');
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Listen for server responses
        this.socket.on('slider:added', (data) => {
            this.emit('sliderAdded', data);
        });

        this.socket.on('slider:updated', (data) => {
            this.emit('sliderUpdated', data);
        });

        this.socket.on('slider:deleted', (data) => {
            this.emit('sliderDeleted', data);
        });

        this.socket.on('sliders:fetched', (data) => {
            this.emit('slidersFetched', data);
        });

        this.socket.on('error', (error) => {
            this.emit('error', error);
        });
    }

    // Event emitter functionality
    emit(event, data) {
        const customEvent = new CustomEvent(event, { detail: data });
        window.dispatchEvent(customEvent);
    }

    // Add new slider
    addSlider(formData) {
        this.socket.emit('slider:add', formData);
    }

    // Update existing slider
    updateSlider(id, formData) {
        this.socket.emit('slider:update', { id, ...formData });
    }

    // Delete slider
    deleteSlider(id) {
        this.socket.emit('slider:delete', { id });
    }

    // Fetch all slides
    getAllSlides() {
        this.socket.emit('sliders:fetch');
    }

    // Disconnect socket
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}

// Create a singleton instance
const heroSliderService = new HeroSliderService();

// Export the singleton instance
export default heroSliderService; 