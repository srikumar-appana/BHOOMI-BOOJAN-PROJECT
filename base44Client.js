class MockEntity {
    constructor(name) {
        this.name = name;
        this.data = [];
    }

    async create(data) {
        const newItem = { id: Math.random().toString(36).substr(2, 9), ...data };
        this.data.push(newItem);
        console.log(`[Base44 Mock] Created ${this.name}:`, newItem);
        return newItem;
    }

    async filter(query) {
        console.log(`[Base44 Mock] Filtering ${this.name} with:`, query);
        // Simple mock filtering
        return this.data.filter(item => {
            for (let key in query) {
                if (item[key] !== query[key]) return false;
            }
            return true;
        });
    }

    async update(id, updates) {
        console.log(`[Base44 Mock] Updating ${this.name} ${id} with:`, updates);
        const index = this.data.findIndex(item => item.id === id);
        if (index !== -1) {
            this.data[index] = { ...this.data[index], ...updates };
            return this.data[index];
        }
        return null;
    }

    async list() {
        return this.data;
    }
}

export const base44 = {
    entities: {
        OTP: new MockEntity('OTP'),
        AppUser: new MockEntity('AppUser'),
        Donation: new MockEntity('Donation'),
        // Add other entities as needed
    }
};
