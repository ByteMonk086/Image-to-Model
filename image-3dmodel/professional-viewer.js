// Professional 3D Viewer - Enhanced Image2Model
class Professional3DViewer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.currentModel = null;
        this.grid = null;
        this.axis = null;
        this.lights = {};
        
        // Viewer state
        this.viewMode = 'solid';
        this.showGrid = true;
        this.showAxis = true;
        this.showBoundingBox = false;
        this.isMeasuring = false;
        this.isCrossSection = false;
        this.measurementPoints = [];
        this.measurementLines = [];
        this.crossSectionPlane = null;
        this.crossSectionPosition = 0;
        this.crossSectionAxis = 'x';
        
        // Animation
        this.autoRotateLight = false;
        this.animationId = null;
        this.clock = new THREE.Clock();
        
        // Performance
        this.frameCount = 0;
        this.lastTime = performance.now();
        
        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupControls();
        this.setupLighting();
        this.setupGridAndAxis();
        this.setupEventListeners();
        this.animate();
        
        // Load sample model if available
        setTimeout(() => {
            this.loadSampleModel();
        }, 1000);
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2d3748);
        this.scene.fog = new THREE.Fog(0x2d3748, 50, 200);
    }

    setupCamera() {
        const canvas = document.getElementById('viewer-canvas');
        this.camera = new THREE.PerspectiveCamera(
            75, 
            canvas.clientWidth / canvas.clientHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(10, 10, 10);
    }

    setupRenderer() {
        const canvas = document.getElementById('viewer-canvas');
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: canvas, 
            antialias: true,
            preserveDrawingBuffer: true 
        });
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1;
    }

    setupControls() {
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 1;
        this.controls.maxDistance = 100;
        this.controls.maxPolarAngle = Math.PI;
    }

    setupLighting() {
        // Ambient light
        this.lights.ambient = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(this.lights.ambient);

        // Main directional light
        this.lights.directional = new THREE.DirectionalLight(0xffffff, 1.0);
        this.lights.directional.position.set(10, 10, 5);
        this.lights.directional.castShadow = true;
        this.lights.directional.shadow.mapSize.width = 2048;
        this.lights.directional.shadow.mapSize.height = 2048;
        this.lights.directional.shadow.camera.near = 0.5;
        this.lights.directional.shadow.camera.far = 50;
        this.scene.add(this.lights.directional);

        // Rim light
        this.lights.rim = new THREE.DirectionalLight(0x4080ff, 0.3);
        this.lights.rim.position.set(-5, 5, -5);
        this.scene.add(this.lights.rim);

        // Point lights for better illumination
        this.lights.point1 = new THREE.PointLight(0xffffff, 0.4);
        this.lights.point1.position.set(-10, -10, -5);
        this.scene.add(this.lights.point1);

        this.lights.point2 = new THREE.PointLight(0xffffff, 0.3);
        this.lights.point2.position.set(10, -10, 5);
        this.scene.add(this.lights.point2);
    }

    setupGridAndAxis() {
        // Grid
        this.grid = new THREE.GridHelper(20, 20, 0x444444, 0x222222);
        this.scene.add(this.grid);

        // Axis helper
        this.axis = new THREE.AxesHelper(5);
        this.scene.add(this.axis);
    }

    setupEventListeners() {
        // File loading
        document.getElementById('load-file-btn').addEventListener('click', () => {
            document.getElementById('file-input').click();
        });

        document.getElementById('file-input').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.loadModelFromFile(file);
            }
        });

        document.getElementById('load-sample-btn').addEventListener('click', () => {
            this.loadSampleModel();
        });

        // View controls
        document.getElementById('reset-view-btn').addEventListener('click', () => {
            this.resetView();
        });

        document.getElementById('fullscreen-btn').addEventListener('click', () => {
            this.toggleFullscreen();
        });

        // Preset views
        ['front', 'back', 'left', 'right', 'top', 'bottom'].forEach(view => {
            document.getElementById(`view-${view}`).addEventListener('click', () => {
                this.setPresetView(view);
            });
        });

        // Display modes
        document.getElementById('mode-solid').addEventListener('click', () => {
            this.setDisplayMode('solid');
        });

        document.getElementById('mode-wireframe').addEventListener('click', () => {
            this.setDisplayMode('wireframe');
        });

        document.getElementById('mode-points').addEventListener('click', () => {
            this.setDisplayMode('points');
        });

        document.getElementById('mode-xray').addEventListener('click', () => {
            this.setDisplayMode('xray');
        });

        // Analysis tools
        document.getElementById('measure-btn').addEventListener('click', () => {
            this.toggleMeasurementTool();
        });

        document.getElementById('section-btn').addEventListener('click', () => {
            this.toggleCrossSection();
        });

        document.getElementById('analysis-btn').addEventListener('click', () => {
            this.showAnalysisModal();
        });

        // Grid and axis toggles
        document.getElementById('show-grid').addEventListener('change', (e) => {
            this.toggleGrid(e.target.checked);
        });

        document.getElementById('show-axis').addEventListener('change', (e) => {
            this.toggleAxis(e.target.checked);
        });

        document.getElementById('show-bounding-box').addEventListener('change', (e) => {
            this.toggleBoundingBox(e.target.checked);
        });

        // Lighting controls
        document.getElementById('ambient-light').addEventListener('input', (e) => {
            this.lights.ambient.intensity = parseFloat(e.target.value);
        });

        document.getElementById('directional-light').addEventListener('input', (e) => {
            this.lights.directional.intensity = parseFloat(e.target.value);
        });

        document.getElementById('auto-rotate-light').addEventListener('click', () => {
            this.toggleAutoRotateLight();
        });

        // Cross section controls
        document.getElementById('section-position').addEventListener('input', (e) => {
            this.updateCrossSection(parseFloat(e.target.value));
        });

        document.querySelectorAll('input[name="section-plane"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.crossSectionAxis = e.target.value;
                this.updateCrossSection(this.crossSectionPosition);
            });
        });

        document.getElementById('close-section').addEventListener('click', () => {
            this.toggleCrossSection();
        });

        // Measurement controls
        document.getElementById('clear-measurement').addEventListener('click', () => {
            this.clearMeasurements();
        });

        // Analysis modal
        document.getElementById('close-analysis').addEventListener('click', () => {
            this.hideAnalysisModal();
        });

        // Help button
        document.getElementById('help-btn').addEventListener('click', () => {
            this.toggleShortcutsHelp();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });

        // Canvas click for measurement
        this.renderer.domElement.addEventListener('click', (e) => {
            if (this.isMeasuring) {
                this.handleMeasurementClick(e);
            }
        });
    }

    loadModelFromFile(file) {
        const url = URL.createObjectURL(file);
        const extension = file.name.split('.').pop().toLowerCase();
        
        document.getElementById('loading-overlay').classList.remove('hidden');
        document.getElementById('model-name').textContent = file.name;

        switch (extension) {
            case 'stl':
                this.loadSTLModel(url);
                break;
            case 'obj':
                this.loadOBJModel(url);
                break;
            case 'glb':
            case 'gltf':
                this.loadGLTFModel(url);
                break;
            default:
                alert('Unsupported file format. Please use STL, OBJ, or GLB files.');
                document.getElementById('loading-overlay').classList.add('hidden');
        }
    }

    loadSTLModel(url) {
        const loader = new THREE.STLLoader();
        loader.load(url, (geometry) => {
            const material = new THREE.MeshPhongMaterial({
                color: 0xcccccc,
                specular: 0x111111,
                shininess: 200
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            this.addModelToScene(mesh, 'STL Model');
            URL.revokeObjectURL(url);
        }, undefined, (error) => {
            console.error('Error loading STL:', error);
            document.getElementById('loading-overlay').classList.add('hidden');
        });
    }

    loadOBJModel(url) {
        const loader = new THREE.OBJLoader();
        loader.load(url, (object) => {
            // Apply material to all child meshes
            object.traverse((child) => {
                if (child instanceof THREE.Mesh) {
                    child.material = new THREE.MeshPhongMaterial({
                        color: 0xcccccc,
                        specular: 0x111111,
                        shininess: 200
                    });
                }
            });
            
            this.addModelToScene(object, 'OBJ Model');
            URL.revokeObjectURL(url);
        }, undefined, (error) => {
            console.error('Error loading OBJ:', error);
            document.getElementById('loading-overlay').classList.add('hidden');
        });
    }

    loadGLTFModel(url) {
        const loader = new THREE.GLTFLoader();
        loader.load(url, (gltf) => {
            const object = gltf.scene;
            this.addModelToScene(object, 'GLTF Model');
            URL.revokeObjectURL(url);
        }, undefined, (error) => {
            console.error('Error loading GLTF:', error);
            document.getElementById('loading-overlay').classList.add('hidden');
        });
    }

    loadSampleModel() {
        // Create a sample 3D model (cube with rounded edges)
        const geometry = new THREE.BoxGeometry(5, 5, 5, 2, 2, 2);
        const material = new THREE.MeshPhongMaterial({
            color: 0x667eea,
            specular: 0x111111,
            shininess: 200
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        this.addModelToScene(mesh, 'Sample Cube Model');
    }

    addModelToScene(object, name) {
        // Remove existing model
        if (this.currentModel) {
            this.scene.remove(this.currentModel);
        }

        this.currentModel = object;
        this.currentModel.castShadow = true;
        this.currentModel.receiveShadow = true;
        
        // Center the model
        const box = new THREE.Box3().setFromObject(this.currentModel);
        const center = box.getCenter(new THREE.Vector3());
        this.currentModel.position.sub(center);
        
        this.scene.add(this.currentModel);
        
        // Update info
        this.updateModelInfo();
        
        // Reset view
        this.resetView();
        
        // Hide loading
        document.getElementById('loading-overlay').classList.add('hidden');
        
        // Update model name
        document.getElementById('model-name').textContent = name;
    }

    updateModelInfo() {
        if (!this.currentModel) return;

        const geometry = this.getGeometryFromObject(this.currentModel);
        if (!geometry) return;

        // Count vertices and faces
        const vertices = geometry.attributes.position ? geometry.attributes.position.count : 0;
        const faces = geometry.index ? geometry.index.count / 3 : vertices / 3;

        // Calculate dimensions
        const box = new THREE.Box3().setFromObject(this.currentModel);
        const size = box.getSize(new THREE.Vector3());
        const volume = size.x * size.y * size.z;
        const surfaceArea = this.calculateSurfaceArea(geometry);

        // Update UI
        document.getElementById('info-vertices').textContent = vertices.toLocaleString();
        document.getElementById('info-faces').textContent = Math.floor(faces).toLocaleString();
        document.getElementById('info-size').textContent = 
            `${size.x.toFixed(1)} x ${size.y.toFixed(1)} x ${size.z.toFixed(1)}`;
        document.getElementById('info-volume').textContent = `${volume.toFixed(1)} cm³`;

        // Update analysis modal
        document.getElementById('analysis-vertices').textContent = vertices.toLocaleString();
        document.getElementById('analysis-faces').textContent = Math.floor(faces).toLocaleString();
        document.getElementById('analysis-edges').textContent = Math.floor(faces * 1.5).toLocaleString();
        document.getElementById('analysis-triangles').textContent = Math.floor(faces).toLocaleString();
        document.getElementById('analysis-width').textContent = `${size.x.toFixed(1)} mm`;
        document.getElementById('analysis-height').textContent = `${size.y.toFixed(1)} mm`;
        document.getElementById('analysis-depth').textContent = `${size.z.toFixed(1)} mm`;
        document.getElementById('analysis-volume').textContent = `${volume.toFixed(1)} cm³`;
        document.getElementById('analysis-surface').textContent = `${surfaceArea.toFixed(1)} cm²`;
    }

    getGeometryFromObject(object) {
        if (object instanceof THREE.Mesh) {
            return object.geometry;
        } else if (object.children && object.children.length > 0) {
            for (const child of object.children) {
                if (child instanceof THREE.Mesh) {
                    return child.geometry;
                }
            }
        }
        return null;
    }

    calculateSurfaceArea(geometry) {
        if (!geometry.index && !geometry.attributes.position) return 0;

        let area = 0;
        const positions = geometry.attributes.position.array;
        
        if (geometry.index) {
            const indices = geometry.index.array;
            for (let i = 0; i < indices.length; i += 3) {
                const a = new THREE.Vector3(positions[indices[i] * 3], positions[indices[i] * 3 + 1], positions[indices[i] * 3 + 2]);
                const b = new THREE.Vector3(positions[indices[i + 1] * 3], positions[indices[i + 1] * 3 + 1], positions[indices[i + 1] * 3 + 2]);
                const c = new THREE.Vector3(positions[indices[i + 2] * 3], positions[indices[i + 2] * 3 + 1], positions[indices[i + 2] * 3 + 2]);
                area += this.triangleArea(a, b, c);
            }
        } else {
            for (let i = 0; i < positions.length; i += 9) {
                const a = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
                const b = new THREE.Vector3(positions[i + 3], positions[i + 4], positions[i + 5]);
                const c = new THREE.Vector3(positions[i + 6], positions[i + 7], positions[i + 8]);
                area += this.triangleArea(a, b, c);
            }
        }
        
        return area / 100; // Convert to cm²
    }

    triangleArea(a, b, c) {
        const ab = new THREE.Vector3().subVectors(b, a);
        const ac = new THREE.Vector3().subVectors(c, a);
        return ab.cross(ac).length() / 2;
    }

    setPresetView(view) {
        if (!this.currentModel) return;

        const box = new THREE.Box3().setFromObject(this.currentModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        const distance = maxDim * 2;

        switch (view) {
            case 'front':
                this.camera.position.set(center.x, center.y, center.z + distance);
                break;
            case 'back':
                this.camera.position.set(center.x, center.y, center.z - distance);
                break;
            case 'left':
                this.camera.position.set(center.x - distance, center.y, center.z);
                break;
            case 'right':
                this.camera.position.set(center.x + distance, center.y, center.z);
                break;
            case 'top':
                this.camera.position.set(center.x, center.y + distance, center.z);
                break;
            case 'bottom':
                this.camera.position.set(center.x, center.y - distance, center.z);
                break;
        }

        this.camera.lookAt(center);
        this.controls.target = center;
        this.controls.update();
    }

    setDisplayMode(mode) {
        if (!this.currentModel) return;

        this.viewMode = mode;
        
        // Update UI
        document.querySelectorAll('[id^="mode-"]').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById(`mode-${mode}`).classList.add('active');
        document.getElementById('info-mode').textContent = mode.charAt(0).toUpperCase() + mode.slice(1);

        this.currentModel.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                switch (mode) {
                    case 'solid':
                        child.material.wireframe = false;
                        child.material.opacity = 1.0;
                        child.material.transparent = false;
                        child.visible = true;
                        break;
                    case 'wireframe':
                        child.material.wireframe = true;
                        child.material.opacity = 1.0;
                        child.material.transparent = false;
                        child.visible = true;
                        break;
                    case 'points':
                        child.material.wireframe = false;
                        child.visible = false; // Will show points separately
                        break;
                    case 'xray':
                        child.material.wireframe = false;
                        child.material.opacity = 0.3;
                        child.material.transparent = true;
                        child.visible = true;
                        break;
                }
            }
        });

        // Handle points mode
        if (mode === 'points') {
            this.showPoints();
        } else {
            this.hidePoints();
        }
    }

    showPoints() {
        // Create points from geometry
        const geometry = this.getGeometryFromObject(this.currentModel);
        if (geometry && geometry.attributes.position) {
            const positions = geometry.attributes.position.array;
            const pointsGeometry = new THREE.BufferGeometry();
            pointsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            
            const pointsMaterial = new THREE.PointsMaterial({
                color: 0x667eea,
                size: 2,
                sizeAttenuation: false
            });
            
            this.points = new THREE.Points(pointsGeometry, pointsMaterial);
            this.scene.add(this.points);
        }
    }

    hidePoints() {
        if (this.points) {
            this.scene.remove(this.points);
            this.points = null;
        }
    }

    resetView() {
        if (!this.currentModel) return;

        const box = new THREE.Box3().setFromObject(this.currentModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        this.camera.position.set(
            center.x + maxDim * 1.5,
            center.y + maxDim * 1.5,
            center.z + maxDim * 1.5
        );
        
        this.camera.lookAt(center);
        this.controls.target = center;
        this.controls.update();
    }

    toggleMeasurementTool() {
        this.isMeasuring = !this.isMeasuring;
        
        if (this.isMeasuring) {
            document.getElementById('measurement-overlay').classList.remove('hidden');
            this.controls.enabled = false;
        } else {
            document.getElementById('measurement-overlay').classList.add('hidden');
            this.controls.enabled = true;
            this.clearMeasurements();
        }
    }

    handleMeasurementClick(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        const mouse = new THREE.Vector2(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -((event.clientY - rect.top) / rect.height) * 2 + 1
        );

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);

        if (this.currentModel) {
            const intersects = raycaster.intersectObject(this.currentModel, true);
            
            if (intersects.length > 0) {
                const point = intersects[0].point;
                this.measurementPoints.push(point);
                
                // Create measurement sphere
                const sphereGeometry = new THREE.SphereGeometry(0.1, 16, 16);
                const sphereMaterial = new THREE.MeshBasicMaterial({ color: 0xff6b6b });
                const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
                sphere.position.copy(point);
                this.scene.add(sphere);
                
                if (this.measurementPoints.length === 2) {
                    // Calculate distance
                    const distance = this.measurementPoints[0].distanceTo(this.measurementPoints[1]);
                    document.getElementById('measurement-result').textContent = 
                        `Distance: ${distance.toFixed(2)} units`;
                    
                    // Draw measurement line
                    const lineGeometry = new THREE.BufferGeometry().setFromPoints(this.measurementPoints);
                    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff6b6b, linewidth: 2 });
                    const line = new THREE.Line(lineGeometry, lineMaterial);
                    this.scene.add(line);
                    this.measurementLines.push(line);
                    
                    this.measurementPoints = []; // Reset for next measurement
                }
            }
        }
    }

    clearMeasurements() {
        // Remove measurement spheres and lines
        this.scene.children = this.scene.children.filter(child => {
            if (child.geometry instanceof THREE.SphereGeometry && child.material.color && child.material.color.getHex() === 0xff6b6b) {
                return false; // Remove spheres
            }
            if (child.geometry instanceof THREE.BufferGeometry && child.material.color && child.material.color.getHex() === 0xff6b6b) {
                return false; // Remove lines
            }
            return true;
        });
        
        this.measurementPoints = [];
        this.measurementLines = [];
        document.getElementById('measurement-result').textContent = '';
    }

    toggleCrossSection() {
        this.isCrossSection = !this.isCrossSection;
        
        if (this.isCrossSection) {
            document.getElementById('section-overlay').classList.remove('hidden');
            this.createCrossSectionPlane();
        } else {
            document.getElementById('section-overlay').classList.add('hidden');
            this.removeCrossSectionPlane();
        }
    }

    createCrossSectionPlane() {
        if (this.crossSectionPlane) {
            this.scene.remove(this.crossSectionPlane);
        }

        const geometry = new THREE.PlaneGeometry(20, 20);
        const material = new THREE.MeshBasicMaterial({
            color: 0x667eea,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        
        this.crossSectionPlane = new THREE.Mesh(geometry, material);
        this.scene.add(this.crossSectionPlane);
        this.updateCrossSection(0);
    }

    removeCrossSectionPlane() {
        if (this.crossSectionPlane) {
            this.scene.remove(this.crossSectionPlane);
            this.crossSectionPlane = null;
        }
    }

    updateCrossSection(position) {
        if (!this.crossSectionPlane || !this.currentModel) return;

        this.crossSectionPosition = position;
        document.getElementById('section-position-value').textContent = position.toFixed(2);

        const box = new THREE.Box3().setFromObject(this.currentModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        switch (this.crossSectionAxis) {
            case 'x':
                this.crossSectionPlane.position.x = center.x + position * size.x / 2;
                this.crossSectionPlane.rotation.y = Math.PI / 2;
                break;
            case 'y':
                this.crossSectionPlane.position.y = center.y + position * size.y / 2;
                this.crossSectionPlane.rotation.x = Math.PI / 2;
                break;
            case 'z':
                this.crossSectionPlane.position.z = center.z + position * size.z / 2;
                break;
        }

        // Update material clipping
        this.currentModel.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                if (!child.userData.originalMaterial) {
                    child.userData.originalMaterial = child.material.clone();
                }
                
                child.material = child.userData.originalMaterial.clone();
                child.material.clippingPlanes = [this.createClippingPlane()];
                child.material.clipIntersection = position > 0;
            }
        });
    }

    createClippingPlane() {
        const plane = new THREE.Plane();
        const box = new THREE.Box3().setFromObject(this.currentModel);
        const center = box.getCenter(new THREE.Vector3());
        const position = center[this.crossSectionAxis] + this.crossSectionPosition * box.getSize(new THREE.Vector3())[this.crossSectionAxis] / 2;
        
        switch (this.crossSectionAxis) {
            case 'x':
                plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(1, 0, 0), new THREE.Vector3(position, 0, 0));
                break;
            case 'y':
                plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, position, 0));
                break;
            case 'z':
                plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, position));
                break;
        }
        
        return plane;
    }

    showAnalysisModal() {
        document.getElementById('analysis-modal').classList.remove('hidden');
    }

    hideAnalysisModal() {
        document.getElementById('analysis-modal').classList.add('hidden');
    }

    toggleGrid(show) {
        this.showGrid = show;
        if (this.grid) {
            this.grid.visible = show;
        }
    }

    toggleAxis(show) {
        this.showAxis = show;
        if (this.axis) {
            this.axis.visible = show;
        }
    }

    toggleBoundingBox(show) {
        this.showBoundingBox = show;
        // Implementation for bounding box would go here
    }

    toggleAutoRotateLight() {
        this.autoRotateLight = !this.autoRotateLight;
        const btn = document.getElementById('auto-rotate-light');
        if (this.autoRotateLight) {
            btn.classList.add('active');
            btn.innerHTML = '<i class="fas fa-stop mr-2"></i>Stop Rotation';
        } else {
            btn.classList.remove('active');
            btn.innerHTML = '<i class="fas fa-sync-alt mr-2"></i>Auto Rotate Light';
        }
    }

    toggleShortcutsHelp() {
        const help = document.getElementById('shortcuts-help');
        help.classList.toggle('hidden');
    }

    handleKeyboardShortcuts(e) {
        if (e.key >= '1' && e.key <= '6') {
            const views = ['front', 'back', 'left', 'right', 'top', 'bottom'];
            this.setPresetView(views[parseInt(e.key) - 1]);
        } else {
            switch (e.key.toLowerCase()) {
                case 'w':
                    this.setDisplayMode('wireframe');
                    break;
                case 's':
                    this.setDisplayMode('solid');
                    break;
                case 'm':
                    this.toggleMeasurementTool();
                    break;
                case 'c':
                    this.toggleCrossSection();
                    break;
                case 'r':
                    this.resetView();
                    break;
                case ' ':
                    e.preventDefault();
                    this.controls.autoRotate = !this.controls.autoRotate;
                    break;
            }
        }
    }

    toggleFullscreen() {
        const container = document.getElementById('viewer-container');
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            container.requestFullscreen();
        }
    }

    onWindowResize() {
        const canvas = document.getElementById('viewer-canvas');
        this.camera.aspect = canvas.clientWidth / canvas.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Update controls
        this.controls.update();

        // Auto rotate light
        if (this.autoRotateLight && this.lights.directional) {
            const time = this.clock.getElapsedTime();
            this.lights.directional.position.x = Math.cos(time * 0.5) * 10;
            this.lights.directional.position.z = Math.sin(time * 0.5) * 10;
        }

        // Calculate FPS
        this.frameCount++;
        const currentTime = performance.now();
        if (currentTime - this.lastTime >= 1000) {
            const fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            document.getElementById('info-fps').textContent = fps;
            this.frameCount = 0;
            this.lastTime = currentTime;
        }

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        if (this.controls) {
            this.controls.dispose();
        }
    }
}

// Initialize viewer when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.viewer = new Professional3DViewer();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (window.viewer) {
        window.viewer.destroy();
    }
});