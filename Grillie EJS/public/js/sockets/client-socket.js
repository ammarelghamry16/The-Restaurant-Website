// import { io } from 'socket.io-client';

class HomeService {
    constructor() {
        this.socket = io('http://localhost:3000', {
            transports: ['websocket'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            timeout: 20000,
            forceNew: false
        });

        this.setupEventListeners();
        this.setupConnectionHandlers();
    }

    setupConnectionHandlers() {
        this.socket.on('connect', () => {
            console.log('Connected to server');
        });

        this.socket.on('connect_error', (error) => {
            console.error('Connection error:', error);
            this.emit('error', { message: 'Failed to connect to server' });
        });

        this.socket.on('disconnect', (reason) => {
            console.log('Disconnected:', reason);
            // Don't manually reconnect - let Socket.IO handle it
        });
    }

    setupEventListeners() {
        // Listen for server responses
        this.socket.on('server:slidesFetched', (data) => {
            this.emit('slidersFetched', data);
        });

        this.socket.on('server:slideAdded', (data) => {
            this.emit('sliderAdded', data);
        });

        this.socket.on('server:slideUpdated', (data) => {
            this.emit('sliderUpdated', data);
        });

        this.socket.on('server:slideDeleted', (data) => {
            this.emit('sliderDeleted', data);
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
        // Create a new FormData object for the image upload
        const imageFormData = new FormData();
        const imageFile = formData.get('imagePath');
        if (imageFile instanceof File) {
            imageFormData.append('image', imageFile);
        }

        // First upload the image
        fetch('/admin/upload-image', {
            method: 'POST',
            body: imageFormData
        })
            .then(response => response.json())
            .then(result => {
                if (result.error) {
                    throw new Error(result.error);
                }
                // Now send the slider data with the image path
                const data = {
                    subtitle: formData.get('subtitle'),
                    title: formData.get('title'),
                    description: formData.get('description'),
                    imagePath: result.imagePath // Use the path returned from the server
                };
                console.log('Sending data to server:', data);
                this.socket.emit('addSlider', data);
            })
            .catch(error => {
                console.error('Error uploading image:', error);
                this.emit('error', { message: 'Failed to upload image' });
            });
    }

    // Update existing slider
    updateSlider(id, formData) {
        const imageFile = formData.get('imagePath');

        if (imageFile instanceof File) {
            // If there's a new image, upload it first
            const imageFormData = new FormData();
            imageFormData.append('image', imageFile);

            fetch('/admin/upload-image', {
                method: 'POST',
                body: imageFormData
            })
                .then(response => response.json())
                .then(result => {
                    if (result.error) {
                        throw new Error(result.error);
                    }
                    // Send update with new image path
                    const data = {
                        id,
                        subtitle: formData.get('subtitle'),
                        title: formData.get('title'),
                        description: formData.get('description'),
                        imagePath: result.imagePath
                    };
                    this.socket.emit('updateSlider', data);
                })
                .catch(error => {
                    console.error('Error uploading image:', error);
                    this.emit('error', { message: 'Failed to upload image' });
                });
        } else {
            // If no new image, just send the update
            const data = {
                id,
                subtitle: formData.get('subtitle'),
                title: formData.get('title'),
                description: formData.get('description'),
                imagePath: formData.get('imagePath') // Keep existing image path
            };
            this.socket.emit('updateSlider', data);
        }
    }

    // Delete slider
    deleteSlider(id) {
        this.socket.emit('deleteSlider', id);
    }

    // Fetch all slides
    getAllSlides() {
        this.socket.emit('getAllSlides');
    }

    // Disconnect socket
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}

const homeService = new HomeService();
export default homeService;