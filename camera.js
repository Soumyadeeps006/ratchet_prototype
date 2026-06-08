class CameraController {
    constructor(camera) {
        this.camera = camera;
        this.offset = new THREE.Vector3(0, 4, -8); // Behind and above
        this.lookAtOffset = new THREE.Vector3(0, 1.5, 0);
        this.smoothing = 5.0; // Lerp factor
        this.currentPosition = new THREE.Vector3();
    }

    update(targetPosition) {
        // Calculate desired camera position
        const desiredPosition = targetPosition.clone().add(this.offset);
        
        // Smoothly move towards desired position
        this.currentPosition.lerp(desiredPosition, 0.1); // Fixed lerp factor for now instead of dt for simplicity
        
        this.camera.position.copy(this.currentPosition);
        
        // Always look at the target + some height
        const lookAtPos = targetPosition.clone().add(this.lookAtOffset);
        this.camera.lookAt(lookAtPos);
    }
}
