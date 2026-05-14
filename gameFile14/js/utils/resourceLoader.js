const ResourceLoader = {
    resources: {},
    loaded: 0,
    total: 0,
    
    loadResources: function(callback) {
        const resourcesToLoad = [
            { type: 'plant_peashooter', icon: '🌱' },
            { type: 'plant_sunflower', icon: '🌻' },
            { type: 'plant_wallnut', icon: '🥜' },
            { type: 'plant_cherrybomb', icon: '🍒' },
            { type: 'plant_snowpea', icon: '❄️' },
            { type: 'zombie_normal', icon: '🧟' },
            { type: 'zombie_conehead', icon: '🧟‍♂️' },
            { type: 'zombie_buckethead', icon: '🧟‍♀️' },
            { type: 'zombie_polevaulting', icon: '🏃' },
            { type: 'sun', icon: '☀️' },
            { type: 'projectile_normal', icon: '🟢' },
            { type: 'projectile_snow', icon: '🔵' }
        ];
        
        this.total = resourcesToLoad.length;
        this.loaded = 0;
        
        resourcesToLoad.forEach(resource => {
            this.resources[resource.type] = resource.icon;
            this.loaded++;
        });
        
        if (callback) callback();
    },
    
    getResource: function(type) {
        return this.resources[type];
    },
    
    getProgress: function() {
        return this.total > 0 ? this.loaded / this.total : 0;
    }
};