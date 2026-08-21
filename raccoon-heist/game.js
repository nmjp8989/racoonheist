// Raccoon Heist 3D Game
let scene, camera, renderer;
let raccoon, trashCans = [], humans = [], obstacles = [];
let score = 0;
let gameTime = 0;
let gameActive = true;
let health = 100;
const maxHealth = 100;
const totalTrash = 5;
const timeLimit = 120; // 2 minutes

// Player controls
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let canJump = false;
let isSprinting = false;
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let euler = new THREE.Euler(0, 0, 0, 'YXZ');
const PI_2 = Math.PI / 2;

// Pointer lock controls
let isLocked = false;

function init() {
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky blue
    scene.fog = new THREE.Fog(0x87ceeb, 20, 100);

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Create environment
    createGround();
    createRaccoon();
    createTrashCans();
    createHumans();
    createObstacles();
    createBuildings();

    // Event listeners
    setupControls();
    window.addEventListener('resize', onWindowResize);
    document.getElementById('restart-btn').addEventListener('click', restartGame);

    // Start game loop
    animate();
    
    // Start timer
    setInterval(updateTimer, 1000);
}

function createGround() {
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4caf50,
        roughness: 0.8
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Add some grass details
    for (let i = 0; i < 200; i++) {
        const grassGeo = new THREE.ConeGeometry(0.1, 0.3, 4);
        const grassMat = new THREE.MeshStandardMaterial({ color: 0x66bb6a });
        const grass = new THREE.Mesh(grassGeo, grassMat);
        grass.position.set(
            (Math.random() - 0.5) * 90,
            0.15,
            (Math.random() - 0.5) * 90
        );
        grass.castShadow = true;
        scene.add(grass);
    }
}

function createRaccoon() {
    raccoon = new THREE.Group();

    // Body
    const bodyGeo = new THREE.BoxGeometry(0.6, 0.4, 0.8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x666666 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    raccoon.add(body);

    // Head
    const headGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const headMat = new THREE.MeshStandardMaterial({ color: 0x666666 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(0, 0.4, 0.6);
    head.castShadow = true;
    raccoon.add(head);

    // Mask (black around eyes)
    const maskGeo = new THREE.BoxGeometry(0.42, 0.15, 0.2);
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const mask = new THREE.Mesh(maskGeo, maskMat);
    mask.position.set(0, 0.45, 0.7);
    raccoon.add(mask);

    // Ears
    const earGeo = new THREE.ConeGeometry(0.1, 0.15, 8);
    const earMat = new THREE.MeshStandardMaterial({ color: 0x666666 });
    const leftEar = new THREE.Mesh(earGeo, earMat);
    leftEar.position.set(-0.15, 0.65, 0.6);
    raccoon.add(leftEar);
    const rightEar = new THREE.Mesh(earGeo, earMat);
    rightEar.position.set(0.15, 0.65, 0.6);
    raccoon.add(rightEar);

    // Tail (striped)
    const tailGeo = new THREE.CylinderGeometry(0.08, 0.05, 0.6, 8);
    const tailMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const tail = new THREE.Mesh(tailGeo, tailMat);
    tail.rotation.x = Math.PI / 3;
    tail.position.set(0, 0.2, -0.5);
    raccoon.add(tail);

    // Add stripes to tail
    for (let i = 0; i < 3; i++) {
        const stripeGeo = new THREE.CylinderGeometry(0.09, 0.06, 0.15, 8);
        const stripeMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.rotation.x = Math.PI / 3;
        stripe.position.set(0, 0.2 + i * 0.15, -0.5 - i * 0.15);
        raccoon.add(stripe);
    }

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.3, 8);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x666666 });
    const positions = [
        [-0.2, -0.35, 0.2], [0.2, -0.35, 0.2],
        [-0.2, -0.35, -0.2], [0.2, -0.35, -0.2]
    ];
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(...pos);
        raccoon.add(leg);
    });

    scene.add(raccoon);
    raccoon.position.set(0, 0.3, 0);
}

function createTrashCans() {
    const trashPositions = [
        { x: 20, z: 20 }, { x: -25, z: 15 }, { x: 15, z: -25 },
        { x: -20, z: -20 }, { x: 30, z: -10 }
    ];

    trashPositions.forEach((pos, index) => {
        const trashGroup = new THREE.Group();

        // Can body
        const canGeo = new THREE.CylinderGeometry(0.5, 0.4, 0.8, 16);
        const canMat = new THREE.MeshStandardMaterial({ color: 0x2f4f4f });
        const can = new THREE.Mesh(canGeo, canMat);
        can.castShadow = true;
        trashGroup.add(can);

        // Lid
        const lidGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 16);
        const lidMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
        const lid = new THREE.Mesh(lidGeo, lidMat);
        lid.position.y = 0.45;
        trashGroup.add(lid);

        // Glowing trash inside
        const trashGeo = new THREE.SphereGeometry(0.3, 8, 8);
        const trashMat = new THREE.MeshStandardMaterial({ 
            color: 0xffd700,
            emissive: 0xffd700,
            emissiveIntensity: 0.5
        });
        const trash = new THREE.Mesh(trashGeo, trashMat);
        trash.position.y = 0.2;
        trashGroup.add(trash);

        trashGroup.position.set(pos.x, 0.4, pos.z);
        scene.add(trashGroup);
        trashCans.push({ mesh: trashGroup, collected: false, id: index });
    });
}

function createHumans() {
    const humanPositions = [
        { x: 10, z: -10 }, { x: -15, z: 25 }, { x: 25, z: 5 }
    ];

    humanPositions.forEach(pos => {
        const humanGroup = new THREE.Group();

        // Body
        const bodyGeo = new THREE.CylinderGeometry(0.3, 0.4, 1.2, 8);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff6347 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.castShadow = true;
        humanGroup.add(body);

        // Head
        const headGeo = new THREE.SphereGeometry(0.25, 8, 8);
        const headMat = new THREE.MeshStandardMaterial({ color: 0xffdbac });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.y = 0.8;
        humanGroup.add(head);

        // Arms
        const armGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8);
        const armMat = new THREE.MeshStandardMaterial({ color: 0xff6347 });
        const leftArm = new THREE.Mesh(armGeo, armMat);
        leftArm.position.set(-0.4, 0.3, 0);
        leftArm.rotation.z = Math.PI / 8;
        humanGroup.add(leftArm);
        const rightArm = new THREE.Mesh(armGeo, armMat);
        rightArm.position.set(0.4, 0.3, 0);
        rightArm.rotation.z = -Math.PI / 8;
        humanGroup.add(rightArm);

        humanGroup.position.set(pos.x, 0.6, pos.z);
        scene.add(humanGroup);
        humans.push({ 
            mesh: humanGroup, 
            speed: 2 + Math.random() * 2,
            direction: new THREE.Vector3(Math.random()-0.5, 0, Math.random()-0.5).normalize()
        });
    });
}

function createObstacles() {
    // Create fences
    for (let i = 0; i < 20; i++) {
        const fenceGeo = new THREE.BoxGeometry(0.1, 0.8, 1);
        const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
        const fence = new THREE.Mesh(fenceGeo, fenceMat);
        fence.position.set(
            (Math.random() - 0.5) * 80,
            0.4,
            (Math.random() - 0.5) * 80
        );
        fence.rotation.y = Math.random() * Math.PI;
        fence.castShadow = true;
        scene.add(fence);
        obstacles.push(fence);
    }

    // Create cars
    for (let i = 0; i < 5; i++) {
        const carGroup = new THREE.Group();
        
        const carBodyGeo = new THREE.BoxGeometry(2, 0.6, 4);
        const carBodyMat = new THREE.MeshStandardMaterial({ 
            color: Math.random() * 0xffffff 
        });
        const carBody = new THREE.Mesh(carBodyGeo, carBodyMat);
        carBody.position.y = 0.3;
        carBody.castShadow = true;
        carGroup.add(carBody);

        const carTopGeo = new THREE.BoxGeometry(1.8, 0.4, 2);
        const carTop = new THREE.Mesh(carTopGeo, carBodyMat);
        carTop.position.y = 0.8;
        carGroup.add(carTop);

        carGroup.position.set(
            (Math.random() - 0.5) * 70,
            0,
            (Math.random() - 0.5) * 70
        );
        carGroup.rotation.y = Math.random() * Math.PI;
        scene.add(carGroup);
        obstacles.push(carBody);
    }
}

function createBuildings() {
    // Create simple buildings around the perimeter
    const buildingPositions = [
        { x: 45, z: 0, w: 10, d: 100 },
        { x: -45, z: 0, w: 10, d: 100 },
        { x: 0, z: 45, w: 100, d: 10 },
        { x: 0, z: -45, w: 100, d: 10 }
    ];

    buildingPositions.forEach(pos => {
        const buildingGeo = new THREE.BoxGeometry(pos.w, 15, pos.d);
        const buildingMat = new THREE.MeshStandardMaterial({ 
            color: 0x555555,
            roughness: 0.7
        });
        const building = new THREE.Mesh(buildingGeo, buildingMat);
        building.position.set(pos.x, 7.5, pos.z);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);
    });
}

function setupControls() {
    // Keyboard controls
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Mouse look with pointer lock
    document.addEventListener('click', () => {
        if (gameActive) {
            document.body.requestPointerLock();
        }
    });

    document.addEventListener('pointerlockchange', () => {
        isLocked = document.pointerLockElement === document.body;
    });

    document.addEventListener('mousemove', (event) => {
        if (isLocked && gameActive) {
            euler.setFromQuaternion(camera.quaternion);
            euler.y -= event.movementX * 0.002;
            euler.x -= event.movementY * 0.002;
            euler.x = Math.max(-PI_2, Math.min(PI_2, euler.x));
            camera.quaternion.setFromEuler(euler);
        }
    });
}

function onKeyDown(event) {
    switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
            moveForward = true;
            break;
        case 'KeyS':
        case 'ArrowDown':
            moveBackward = true;
            break;
        case 'KeyA':
        case 'ArrowLeft':
            moveLeft = true;
            break;
        case 'KeyD':
        case 'ArrowRight':
            moveRight = true;
            break;
        case 'Space':
            if (canJump) {
                velocity.y += 8;
                canJump = false;
            }
            break;
        case 'ShiftLeft':
        case 'ShiftRight':
            isSprinting = true;
            break;
    }
}

function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
            moveForward = false;
            break;
        case 'KeyS':
        case 'ArrowDown':
            moveBackward = false;
            break;
        case 'KeyA':
        case 'ArrowLeft':
            moveLeft = false;
            break;
        case 'KeyD':
        case 'ArrowRight':
            moveRight = false;
            break;
        case 'ShiftLeft':
        case 'ShiftRight':
            isSprinting = false;
            break;
    }
}

function updatePlayer(delta) {
    if (!gameActive) return;

    // Apply gravity
    velocity.y -= 20 * delta;

    // Calculate movement direction
    direction.z = Number(moveForward) - Number(moveBackward);
    direction.x = Number(moveRight) - Number(moveLeft);
    direction.normalize();

    // Get camera direction
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    camDir.y = 0;
    camDir.normalize();

    const camRight = new THREE.Vector3();
    camRight.crossVectors(camDir, new THREE.Vector3(0, 1, 0));

    // Calculate movement vector
    const moveVec = new THREE.Vector3();
    if (moveForward || moveBackward) {
        moveVec.add(camDir.clone().multiplyScalar(direction.z));
    }
    if (moveLeft || moveRight) {
        moveVec.add(camRight.clone().multiplyScalar(direction.x));
    }

    // Apply speed (sprint modifier)
    const speed = isSprinting ? 12 : 6;
    if (moveVec.length() > 0) {
        moveVec.normalize().multiplyScalar(speed * delta);
        raccoon.position.add(moveVec);
        
        // Rotate raccoon to face movement direction
        const targetRotation = Math.atan2(moveVec.x, moveVec.z);
        raccoon.rotation.y = targetRotation;
    }

    // Apply vertical velocity
    raccoon.position.y += velocity.y * delta;

    // Ground collision
    if (raccoon.position.y < 0.3) {
        raccoon.position.y = 0.3;
        velocity.y = 0;
        canJump = true;
    }

    // Boundary check
    raccoon.position.x = Math.max(-45, Math.min(45, raccoon.position.x));
    raccoon.position.z = Math.max(-45, Math.min(45, raccoon.position.z));

    // Update camera position to follow raccoon
    camera.position.x = raccoon.position.x;
    camera.position.z = raccoon.position.z + 3;
    camera.position.y = raccoon.position.y + 2;
}

function updateHumans(delta) {
    if (!gameActive) return;

    humans.forEach(human => {
        // Move human in their pattern
        human.mesh.position.add(human.direction.clone().multiplyScalar(human.speed * delta));
        
        // Bounce off boundaries
        if (human.mesh.position.x > 40 || human.mesh.position.x < -40) {
            human.direction.x *= -1;
        }
        if (human.mesh.position.z > 40 || human.mesh.position.z < -40) {
            human.direction.z *= -1;
        }

        // Check collision with player
        const distance = human.mesh.position.distanceTo(raccoon.position);
        if (distance < 1.5) {
            health -= 30 * delta;
            updateHealthBar();
            if (health <= 0) {
                endGame(false);
            }
        }
    });
}

function checkTrashCollection() {
    if (!gameActive) return;

    trashCans.forEach(trash => {
        if (!trash.collected) {
            const distance = trash.mesh.position.distanceTo(raccoon.position);
            if (distance < 1.5) {
                trash.collected = true;
                trash.mesh.visible = false;
                score++;
                updateScore();
                
                if (score >= totalTrash) {
                    endGame(true);
                }
            }
        }
    });
}

function updateScore() {
    document.getElementById('score-display').textContent = `🗑️ Trash Collected: ${score}/${totalTrash}`;
}

function updateTimer() {
    if (!gameActive) return;
    
    gameTime++;
    const minutes = Math.floor(gameTime / 60);
    const seconds = gameTime % 60;
    document.getElementById('time-display').textContent = `⏱️ Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    if (gameTime >= timeLimit) {
        endGame(false);
    }
}

function updateHealthBar() {
    const healthPercent = Math.max(0, (health / maxHealth) * 100);
    document.getElementById('health-fill').style.width = `${healthPercent}%`;
}

function endGame(won) {
    gameActive = false;
    document.exitPointerLock();
    
    const gameOverDiv = document.getElementById('game-over');
    const title = document.getElementById('game-over-title');
    const message = document.getElementById('game-over-message');
    
    gameOverDiv.style.display = 'block';
    
    if (won) {
        title.textContent = '🎉 Heist Successful!';
        title.style.color = '#44ff44';
        message.textContent = `You collected all ${totalTrash} trash cans in ${Math.floor(gameTime/60)}:${(gameTime%60).toString().padStart(2, '0')}!`;
    } else {
        title.textContent = '💀 Caught by Humans!';
        title.style.color = '#ff4444';
        message.textContent = 'The angry humans caught you before you could complete your heist!';
    }
}

function restartGame() {
    // Reset game state
    score = 0;
    gameTime = 0;
    health = maxHealth;
    gameActive = true;
    
    // Reset UI
    document.getElementById('game-over').style.display = 'none';
    updateScore();
    updateHealthBar();
    document.getElementById('time-display').textContent = '⏱️ Time: 0:00';
    
    // Reset raccoon position
    raccoon.position.set(0, 0.3, 0);
    velocity.set(0, 0, 0);
    
    // Reset trash cans
    trashCans.forEach(trash => {
        trash.collected = false;
        trash.mesh.visible = true;
    });
    
    // Request pointer lock
    document.body.requestPointerLock();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    const delta = 0.016; // ~60 FPS
    
    updatePlayer(delta);
    updateHumans(delta);
    checkTrashCollection();
    
    // Animate trash glow
    trashCans.forEach(trash => {
        if (!trash.collected) {
            trash.mesh.children[2].rotation.y += 0.05;
            trash.mesh.children[2].scale.setScalar(1 + Math.sin(gameTime * 0.1) * 0.1);
        }
    });
    
    renderer.render(scene, camera);
}

// Initialize game when page loads
window.onload = init;
