let scene, camera, renderer;
let player, controls, cameraController;
let environmentBoxes = [];
let clock;

function init() {
    // Setup Scene
    const container = document.getElementById('game-container');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    scene.fog = new THREE.Fog(0x87CEEB, 20, 100);

    // Setup Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    cameraController = new CameraController(camera);

    // Setup Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    scene.add(dirLight);

    // Environment
    createEnvironment();

    // Controls and Player
    controls = new Controls();
    player = new Player(scene, controls, cameraController);

    // Clock
    clock = new THREE.Clock();

    // Event Listeners
    window.addEventListener('resize', onWindowResize, false);

    // Start Loop
    animate();
}

function createEnvironment() {
    // Ground
    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x55aa55, roughness: 0.8, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Add some platforms
    const platformGeo = new THREE.BoxGeometry(4, 2, 4);
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.7, metalness: 0.2 });
    
    const p1 = new THREE.Mesh(platformGeo, platformMat);
    p1.position.set(5, 1, 5);
    p1.castShadow = true;
    p1.receiveShadow = true;
    scene.add(p1);
    environmentBoxes.push(p1);

    const p2 = new THREE.Mesh(platformGeo, platformMat);
    p2.position.set(-5, 1, 10);
    p2.castShadow = true;
    p2.receiveShadow = true;
    scene.add(p2);
    environmentBoxes.push(p2);
    
    // Add some destructible crates
    const crateGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9, metalness: 0.0 }); // Brown
    
    // Create crate frame geometry to make it look more detailed
    const frameGeo = new THREE.EdgesGeometry(crateGeo);
    const frameMat = new THREE.LineBasicMaterial({ color: 0x5c3a21, linewidth: 2 });
    
    for (let i = 0; i < 5; i++) {
        const crate = new THREE.Mesh(crateGeo, crateMat);
        
        // Add darker frame around the crate
        const frame = new THREE.LineSegments(frameGeo, frameMat);
        crate.add(frame);
        
        crate.position.set(
            (Math.random() - 0.5) * 20,
            0.75, // Half height
            (Math.random() - 0.5) * 20
        );
        crate.castShadow = true;
        crate.receiveShadow = true;
        crate.isCrate = true; // Custom flag for hit detection
        scene.add(crate);
        environmentBoxes.push(crate);
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    const dt = clock.getDelta();
    
    // Cap dt to prevent massive jumps when tab is inactive
    const safeDt = Math.min(dt, 0.1);
    
    if (player) {
        player.update(safeDt, environmentBoxes);
    }

    renderer.render(scene, camera);
}

// Start game when page loads
window.onload = init;
