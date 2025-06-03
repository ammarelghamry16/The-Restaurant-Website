const HeroSlider = require('../models/HeroSlide.js');

class DatabaseOpsDemo {
    slidesArr = [
        {
            id: 0,
            imagePath: '/images/hero-slider-1.jpg',
            subtitle: 'Tradational & Hygine',
            title: `For the love of <br>delicious food`,
            description: 'Come with family & feel the joy of mouthwatering food'
        },
        {
            id: 1,
            imagePath: '/images/hero-slider-1.jpg',
            subtitle: 'Tradational & Hygine',
            title: `For the love of <br>delicious food`,
            description: 'Come with family & feel the joy of mouthwatering food'
        },
        {
            id: 2,
            imagePath: '/images/hero-slider-2.jpg',
            subtitle: 'delightful experience',
            title: `Flavors Inspired by <br>
                                the Seasons`,
            description: 'Come with family & feel the joy of mouthwatering food'
        }
    ]

    getAllSlidesDemo() {
        return this.slidesArr
    };

    addSlideDemo(data) {
        if (!data.subtitle || !data.title || !data.description) {
            throw new Error('Missing required fields');
        }
        // Add id based on array length
        const newSlide = {
            ...data,
            id: this.slidesArr.length
        };
        this.slidesArr.push(newSlide);
        console.log('Updated slides array:', this.slidesArr);
        return newSlide;
    }

    updateSlideDemo(id, formData) {
        // Find the slide by id
        const slideIndex = this.slidesArr.findIndex(slide => slide.id === id);

        if (slideIndex === -1) {
            throw new Error('Slide not found');
        }

        // Update the slide while preserving its id
        const updatedSlide = {
            ...this.slidesArr[slideIndex],
            ...formData,
            id: id // Preserve the original id
        };

        // Replace the old slide with the updated one
        this.slidesArr[slideIndex] = updatedSlide;

        console.log('Updated slides array:', this.slidesArr);
        return updatedSlide;
    }

    deleteSlideDemo(id) {
        const slideIndex = this.slidesArr.findIndex(slide => slide.id === id);

        if (slideIndex === -1) {
            throw new Error('Slide not found');
        }

        // Remove the slide
        this.slidesArr.splice(slideIndex, 1);

        // Reindex remaining slides
        this.slidesArr = this.slidesArr.map((slide, index) => ({
            ...slide,
            id: index
        }));

        console.log('Updated slides array after deletion:', this.slidesArr);
        return { id };
    }
}

class DatabaseOps {
    constructor() {
        this.model = HeroSlider;
    }


    async getAllSlides() {
        try {
            return await this.model.find().sort({ createdAt: -1 });
        }
        catch (error) {
            throw error;
        }
    }

    /////////////////////////////////////////////////// UnChekced //////////////////////////////////

    // Handle form data and create slide
    async addSlide(formData) {
        try {
            // Process form data
            const slideData = {
                subtitle: formData.subtitle,
                title: formData.title,
                description: formData.description,
                imagePath: formData.imagePath,
                isActive: true,
                order: await this.model.countDocuments() // Set order to current count
            };

            // Create in database
            return await this.model.create(slideData);
        } catch (error) {
            throw error;
        }
    }

    // Handle update data and update slide
    async updateSlide(id, formData) {
        try {
            // Process form data
            const updateData = {
                subtitle: formData.subtitle,
                title: formData.title,
                description: formData.description,
                imagePath: formData.imagePath
            };

            // Update in database
            return await this.model.findByIdAndUpdate(
                id,
                updateData,
                { new: true }
            );
        } catch (error) {
            throw error;
        }
    }



    // Delete slide
    async deleteSlide(id) {
        try {
            const deletedSlide = await this.model.findByIdAndDelete(id);
            if (deletedSlide) {
                // Update order of remaining slides
                const remainingSlides = await this.model.find().sort({ order: 1 });
                for (let i = 0; i < remainingSlides.length; i++) {
                    await this.model.findByIdAndUpdate(remainingSlides[i]._id, { order: i });
                }
            }
            return deletedSlide;
        } catch (error) {
            throw error;
        }
    }
}

// Create and export a singleton instance
const databaseOpsDemo = new DatabaseOpsDemo();
const databaseOps = new DatabaseOps();
module.exports = [databaseOpsDemo, databaseOps];