class Player {
    constructor(scene, controls, cameraController) {
        this.scene = scene;
        this.controls = controls;
        this.cameraController = cameraController;

        // Player configuration
        this.speed = 10.0;
        this.jumpForce = 15.0;
        this.gravity = -30.0;
        this.velocity = new THREE.Vector3();
        this.isGrounded = false;
        this.canJump = true;
        
        // Attack configuration
        this.attackDuration = 0.3; // seconds
        this.attackTimer = 0;
        this.isAttacking = false;

        this.initMesh();
        this.initWrench();
    }

    initMesh() {
        this.mesh = new THREE.Group();
        this.mesh.position.y = 5;
        this.scene.add(this.mesh);

        // Materials
        const furMat = new THREE.MeshStandardMaterial({ color: 0xd18b47, roughness: 0.9 });
        const suitMat = new THREE.MeshStandardMaterial({ color: 0x2c4c3b, roughness: 0.7 });
        
        // Body
        const bodyGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.0, 16);
        const body = new THREE.Mesh(bodyGeo, suitMat);
        body.position.y = 0.5;
        body.castShadow = true;
        this.mesh.add(body);

        // Head
        const headGeo = new THREE.SphereGeometry(0.45, 16, 16);
        const head = new THREE.Mesh(headGeo, furMat);
        head.position.y = 1.2;
        head.castShadow = true;
        this.mesh.add(head);

        // Ears
        const earGeo = new THREE.ConeGeometry(0.15, 0.6, 8);
        earGeo.translate(0, 0.3, 0); // Move pivot to base
        
        const earL = new THREE.Mesh(earGeo, furMat);
        earL.position.set(0.3, 1.3, 0);
        earL.rotation.z = -Math.PI / 4;
        earL.rotation.x = -Math.PI / 8;
        this.mesh.add(earL);

        const earR = new THREE.Mesh(earGeo, furMat);
        earR.position.set(-0.3, 1.3, 0);
        earR.rotation.z = Math.PI / 4;
        earR.rotation.x = -Math.PI / 8;
        this.mesh.add(earR);

        // Eyes / Goggles
        const gogglesGeo = new THREE.BoxGeometry(0.6, 0.2, 0.3);
        const gogglesMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.8 });
        const goggles = new THREE.Mesh(gogglesGeo, gogglesMat);
        goggles.position.set(0, 1.3, 0.35);
        this.mesh.add(goggles);
        
        // Arms
        const armGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 8);
        const armL = new THREE.Mesh(armGeo, furMat);
        armL.position.set(0.55, 0.6, 0);
        armL.rotation.z = -Math.PI / 8;
        armL.castShadow = true;
        this.mesh.add(armL);
        
        const armR = new THREE.Mesh(armGeo, furMat);
        armR.position.set(-0.55, 0.6, 0);
        armR.rotation.z = Math.PI / 8;
        armR.castShadow = true;
        this.mesh.add(armR);
    }
    
    initWrench() {
        this.wrenchGroup = new THREE.Group();
        this.mesh.add(this.wrenchGroup);
        
        const handleMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.6, metalness: 0.5 });
        const metalMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.3, metalness: 0.9 });
        const accentMat = new THREE.MeshStandardMaterial({ color: 0xff4400, roughness: 0.5 });
        
        // Wrench Offset Group (to push it to the hand position)
        const wrenchOffset = new THREE.Group();
        // Right hand position relative to player center, and slightly forward
        wrenchOffset.position.set(0.6, 0.4, 0.5);
        this.wrenchGroup.add(wrenchOffset);
        
        // Handle
        const handleGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8);
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.rotation.x = Math.PI / 2;
        wrenchOffset.add(handle);
        
        // Wrench Head 1 (Front)
        const headGroup1 = new THREE.Group();
        headGroup1.position.z = 0.7;
        
        const centerGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.15, 16);
        const center = new THREE.Mesh(centerGeo, accentMat);
        headGroup1.add(center);
        
        const jawGeo = new THREE.TorusGeometry(0.25, 0.08, 8, 16, Math.PI * 1.5);
        const jaw = new THREE.Mesh(jawGeo, metalMat);
        jaw.rotation.x = Math.PI / 2;
        jaw.rotation.z = -Math.PI * 0.75;
        headGroup1.add(jaw);
        
        wrenchOffset.add(headGroup1);
        
        // Wrench Head 2 (Back)
        const headGroup2 = new THREE.Group();
        headGroup2.position.z = -0.7;
        
        const backJawGeo = new THREE.BoxGeometry(0.4, 0.15, 0.3);
        const backJaw = new THREE.Mesh(backJawGeo, metalMat);
        headGroup2.add(backJaw);
        
        wrenchOffset.add(headGroup2);
        
        // Initially hide
        this.wrenchGroup.visible = false;
    }

    update(dt, environmentBoxes) {
        this.handleMovement(dt);
        this.handleAttack(dt, environmentBoxes);
        this.applyPhysics(dt);
        this.checkCollisions(environmentBoxes);
        
        // Tell camera to follow us
        if (this.cameraController) {
            this.cameraController.update(this.mesh.position);
        }
    }

    handleMovement(dt) {
        if (!this.cameraController) return;

        // Get movement vector from controls
        const moveX = this.controls.moveVector.x;
        // Joystick y is up (positive), so we map y to forward (negative z)
        const moveZ = -this.controls.moveVector.y;

        if (moveX !== 0 || moveZ !== 0) {
            // Get camera forward and right vectors (ignoring Y)
            const camForward = new THREE.Vector3();
            this.cameraController.camera.getWorldDirection(camForward);
            camForward.y = 0;
            camForward.normalize();

            const camRight = new THREE.Vector3();
            camRight.crossVectors(this.cameraController.camera.up, camForward).normalize();

            // Calculate movement direction relative to camera
            const moveDir = new THREE.Vector3();
            moveDir.addScaledVector(camRight, -moveX);
            moveDir.addScaledVector(camForward, -moveZ);
            moveDir.normalize();

            // Apply velocity
            this.velocity.x = moveDir.x * this.speed;
            this.velocity.z = moveDir.z * this.speed;

            // Rotate player to face movement direction
            const targetRotation = Math.atan2(moveDir.x, moveDir.z);
            // Smooth rotation
            let diff = targetRotation - this.mesh.rotation.y;
            // Normalize diff to -PI to PI
            while (diff < -Math.PI) diff += Math.PI * 2;
            while (diff > Math.PI) diff -= Math.PI * 2;
            
            this.mesh.rotation.y += diff * 10 * dt;
        } else {
            // Friction/Deceleration
            this.velocity.x = 0;
            this.velocity.z = 0;
        }

        // Jump
        if (this.controls.isJumping && this.isGrounded && this.canJump) {
            this.velocity.y = this.jumpForce;
            this.isGrounded = false;
            this.canJump = false;
        }
        
        if (!this.controls.isJumping) {
            this.canJump = true; // allow jump again after releasing button
        }
    }
    
    handleAttack(dt, environmentBoxes) {
        if (this.controls.isAttacking && !this.isAttacking) {
            this.isAttacking = true;
            this.attackTimer = this.attackDuration;
            this.wrenchGroup.visible = true;
        }
        
        if (this.isAttacking) {
            this.attackTimer -= dt;
            
            // Swing animation: rotate wrench group around Y axis
            const progress = 1.0 - (this.attackTimer / this.attackDuration);
            this.wrenchGroup.rotation.y = -Math.PI * progress; 
            
            // Hit detection logic (simple distance check to crates)
            const playerPos = this.mesh.position;
            const hitDistance = 2.5;
            
            for (let i = environmentBoxes.length - 1; i >= 0; i--) {
                const box = environmentBoxes[i];
                if (box.isCrate) {
                    const dist = playerPos.distanceTo(box.position);
                    if (dist < hitDistance) {
                        // Destroy crate!
                        this.scene.remove(box);
                        environmentBoxes.splice(i, 1);
                    }
                }
            }

            if (this.attackTimer <= 0) {
                this.isAttacking = false;
                this.wrenchGroup.visible = false;
                this.wrenchGroup.rotation.y = 0;
            }
        }
    }

    applyPhysics(dt) {
        // Gravity
        this.velocity.y += this.gravity * dt;

        // Apply velocity to position
        this.mesh.position.x += this.velocity.x * dt;
        this.mesh.position.y += this.velocity.y * dt;
        this.mesh.position.z += this.velocity.z * dt;
    }

    checkCollisions(environmentBoxes) {
        this.isGrounded = false;
        
        // Simple ground collision at Y=0
        if (this.mesh.position.y <= 0.75) { // 0.75 is half height
            this.mesh.position.y = 0.75;
            this.velocity.y = 0;
            this.isGrounded = true;
        }

        // Extremely basic AABB collision with platforms/crates
        const playerRadius = 0.5;
        const playerHeight = 1.5;
        
        for (const box of environmentBoxes) {
            // Get box bounds
            box.geometry.computeBoundingBox();
            const boxMin = box.geometry.boundingBox.min.clone().add(box.position);
            const boxMax = box.geometry.boundingBox.max.clone().add(box.position);
            
            // Check if inside box XZ
            const px = this.mesh.position.x;
            const pz = this.mesh.position.z;
            const py = this.mesh.position.y;
            
            if (px + playerRadius > boxMin.x && px - playerRadius < boxMax.x &&
                pz + playerRadius > boxMin.z && pz - playerRadius < boxMax.z) {
                
                // Top collision (landing on box)
                if (py - playerHeight/2 >= boxMax.y - 0.5 && this.velocity.y <= 0) {
                    this.mesh.position.y = boxMax.y + playerHeight/2;
                    this.velocity.y = 0;
                    this.isGrounded = true;
                } 
                // Bottom collision (hitting head)
                else if (py + playerHeight/2 <= boxMin.y + 0.5 && this.velocity.y > 0) {
                    this.mesh.position.y = boxMin.y - playerHeight/2;
                    this.velocity.y = 0;
                }
            }
        }
    }
}
