class TennisCourt {
    constructor(scene) {
        this.scene = scene;
        this.court = GameConfig.court;
        
        this.createCourt();
    }

    createCourt() {
        const { x, y, width, height } = this.court;
        
        this.background = this.scene.add.rectangle(
            x + width / 2, y + height / 2, width + 20, height + 20, 0x1a5c3a
        );
        this.background.setDepth(0);

        this.courtSurface = this.scene.add.rectangle(
            x + width / 2, y + height / 2, width, height, 0x2d8a5a
        );
        this.courtSurface.setDepth(0);

        const lineColor = 0xffffff;
        const lineWidth = 3;

        this.scene.add.rectangle(
            x + width / 2, y + height / 2, width, lineWidth, lineColor
        );
        this.scene.add.rectangle(
            x + width / 2, y + height / 2, lineWidth, height, lineColor
        );

        const serviceLineDepth = this.court.serviceLine;
        
        this.scene.add.rectangle(
            x + serviceLineDepth, y + height / 2, lineWidth, height, lineColor
        );
        
        this.scene.add.rectangle(
            x + width - serviceLineDepth, y + height / 2, lineWidth, height, lineColor
        );

        this.scene.add.rectangle(
            x + width / 2, y + height / 2, width - serviceLineDepth * 2, lineWidth, lineColor
        );

        const netX = x + width / 2;
        this.netPost1 = this.scene.add.rectangle(netX, y - 5, 6, 20, 0x000000);
        this.netPost1.setDepth(20);
        this.netPost2 = this.scene.add.rectangle(netX, y + height + 5, 6, 20, 0x000000);
        this.netPost2.setDepth(20);

        this.netNet = this.scene.add.rectangle(netX, y + height / 2, 4, height, 0x000000, 0.3);
        this.netNet.setDepth(5);

        this.createMarkings();
    }

    createMarkings() {
        const { x, y, width, height } = this.court;
        
        const centerMarkSize = 20;
        this.scene.add.rectangle(
            x, y + height / 2, centerMarkSize, 2, 0xffffff
        );
        this.scene.add.rectangle(
            x + width, y + height / 2, centerMarkSize, 2, 0xffffff
        );
    }

    isPointInCourt(px, py) {
        const { x, y, width, height } = this.court;
        return px >= x && px <= x + width && py >= y && py <= y + height;
    }

    isPointInServiceBox(px, py, side) {
        const { x, y, width, height, serviceLine } = this.court;
        
        if (side === 1) {
            return px >= x && px <= x + serviceLine && 
                   py >= y && py <= y + height;
        } else {
            return px >= x + width - serviceLine && px <= x + width && 
                   py >= y && py <= y + height;
        }
    }

    destroy() {
        this.background.destroy();
        this.courtSurface.destroy();
        this.netPost1.destroy();
        this.netPost2.destroy();
        this.netNet.destroy();
    }
}
