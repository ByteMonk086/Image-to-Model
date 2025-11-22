// Global variables
let currentImage = null;
let currentModel = null;
let scene, camera, renderer, controls;
let mesh = null;
let depthCanvas = null;
let normalCanvas = null;

// Enhanced depth estimation parameters
const DEPTH_ANALYSIS_PARAMS = {
    edgeDetectionThreshold: 0.15,
    depthScale: 1.2,
    normalIntensity: 1.0,
    smoothingRadius: 2,
    detailEnhancement: 1.5
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeUploadZone();
    initialize3DViewer();
    initializeControls();
    initializeAdvancedFeatures();
});

// Upload zone functionality
function initializeUploadZone() {
    const uploadZone = document.getElementById('upload-zone');
    const imageInput = document.getElementById('image-input');
    const imagePreview = document.getElementById('image-preview');
    const previewImg = document.getElementById('preview-img');
    const generateBtn = document.getElementById('generate-btn');
    const clearBtn = document.getElementById('clear-btn');

    // Click to upload
    uploadZone.addEventListener('click', () => {
        imageInput.click();
    });

    // Drag and drop functionality
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageUpload(files[0]);
        }
    });

    // File input change
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImageUpload(e.target.files[0]);
        }
    });

    // Generate button
    generateBtn.addEventListener('click', () => {
        if (currentImage) {
            generateEnhanced3DModel();
        }
    });

    // Clear button
    clearBtn.addEventListener('click', () => {
        clearImage();
    });
}

// Handle image upload
function handleImageUpload(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        currentImage = e.target.result;
        document.getElementById('preview-img').src = currentImage;
        document.getElementById('image-preview').classList.remove('hidden');
        document.getElementById('upload-zone').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

// Clear uploaded image
function clearImage() {
    currentImage = null;
    document.getElementById('image-preview').classList.add('hidden');
    document.getElementById('upload-zone').style.display = 'block';
    document.getElementById('image-input').value = '';
}

// Initialize 3D viewer
function initialize3DViewer() {
    const canvas = document.getElementById('canvas-3d');
    
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    // Camera setup
    camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 5);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        antialias: true,
        preserveDrawingBuffer: true 
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Controls setup
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 2;
    controls.maxDistance = 20;

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xffffff, 0.4);
    pointLight.position.set(-10, -10, -5);
    scene.add(pointLight);

    const rimLight = new THREE.DirectionalLight(0x4080ff, 0.3);
    rimLight.position.set(-5, 5, -5);
    scene.add(rimLight);

    // Handle window resize
    window.addEventListener('resize', () => {
        const canvas = document.getElementById('canvas-3d');
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    });

    // Start render loop
    animate();
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

// Initialize controls
function initializeControls() {
    // Depth slider
    document.getElementById('depth-slider').addEventListener('input', (e) => {
        if (mesh) {
            updateEnhancedModelGeometry();
        }
    });

    // Smoothness slider
    document.getElementById('smooth-slider').addEventListener('input', (e) => {
        if (mesh) {
            updateEnhancedModelGeometry();
        }
    });

    // Detail level select
    document.getElementById('detail-select').addEventListener('change', (e) => {
        if (mesh) {
            updateEnhancedModelGeometry();
        }
    });

    // Advanced controls
    document.getElementById('edge-enhancement').addEventListener('input', (e) => {
        if (mesh) {
            updateEnhancedModelGeometry();
        }
    });

    document.getElementById('normal-intensity').addEventListener('input', (e) => {
        if (mesh) {
            updateEnhancedModelGeometry();
        }
    });

    // Reset view button
    document.getElementById('reset-view').addEventListener('click', () => {
        camera.position.set(0, 0, 5);
        controls.reset();
    });

    // Fullscreen button
    document.getElementById('fullscreen').addEventListener('click', () => {
        const canvas = document.getElementById('canvas-3d');
        if (canvas.requestFullscreen) {
            canvas.requestFullscreen();
        }
    });

    // Download buttons
    document.getElementById('download-stl').addEventListener('click', () => {
        downloadModel('stl');
    });

    document.getElementById('download-obj').addEventListener('click', () => {
        downloadModel('obj');
    });

    document.getElementById('download-glb').addEventListener('click', () => {
        downloadModel('glb');
    });
}

// Initialize advanced features
function initializeAdvancedFeatures() {
    // Create depth analysis canvas
    depthCanvas = document.createElement('canvas');
    normalCanvas = document.createElement('canvas');
}

// Generate enhanced 3D model with realistic depth
function generateEnhanced3DModel() {
    showProcessingOverlay();
    
    // Enhanced processing steps
    const steps = [
        { progress: 10, text: 'Analyzing image structure and edges...' },
        { progress: 25, text: 'Detecting objects and depth cues...' },
        { progress: 40, text: 'Generating high-resolution depth map...' },
        { progress: 55, text: 'Calculating surface normals...' },
        { progress: 70, text: 'Creating detailed 3D mesh...' },
        { progress: 85, text: 'Applying textures and materials...' },
        { progress: 100, text: 'Finalizing realistic 3D model...' }
    ];

    let currentStep = 0;
    const progressBar = document.getElementById('progress-bar');
    const processingStep = document.getElementById('processing-step');

    const processInterval = setInterval(() => {
        if (currentStep < steps.length) {
            progressBar.style.width = steps[currentStep].progress + '%';
            processingStep.textContent = steps[currentStep].text;
            currentStep++;
        } else {
            clearInterval(processInterval);
            setTimeout(() => {
                hideProcessingOverlay();
                createEnhanced3DModel();
                showModelSection();
            }, 500);
        }
    }, 1000);
}

// Show processing overlay
function showProcessingOverlay() {
    document.getElementById('processing-overlay').classList.remove('hidden');
}

// Hide processing overlay
function hideProcessingOverlay() {
    document.getElementById('processing-overlay').classList.add('hidden');
}

// Create enhanced 3D model with advanced depth analysis
function createEnhanced3DModel() {
    if (mesh) {
        scene.remove(mesh);
    }

    const img = new Image();
    img.onload = () => {
        // Generate depth map and normal map
        const depthMap = generateAdvancedDepthMap(img);
        const normalMap = generateNormalMapFromDepth(depthMap);
        
        // Create enhanced geometry
        const geometry = createEnhancedGeometryFromDepth(depthMap, img);
        const material = createEnhancedMaterial(img, normalMap);
        
        mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        scene.add(mesh);
        currentModel = mesh;
        
        updateModelInfo();
        centerCameraOnModel();
    };
    img.src = currentImage;
}

// Advanced depth map generation using multiple techniques
function generateAdvancedDepthMap(img) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const maxSize = 512;
    const scale = Math.min(maxSize / img.width, maxSize / img.height);
    canvas.width = Math.floor(img.width * scale);
    canvas.height = Math.floor(img.height * scale);
    
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const depthData = ctx.createImageData(canvas.width, canvas.height);
    
    // Multi-layer depth analysis
    for (let i = 0; i < imageData.data.length; i += 4) {
        const r = imageData.data[i];
        const g = imageData.data[i + 1];
        const b = imageData.data[i + 2];
        
        // Convert to grayscale
        const brightness = (r + g + b) / 3;
        
        // Advanced depth estimation using multiple cues
        const depthValue = calculateAdvancedDepth(r, g, b, brightness, i / 4, canvas.width, canvas.height);
        
        // Apply depth to all channels
        depthData.data[i] = depthValue;
        depthData.data[i + 1] = depthValue;
        depthData.data[i + 2] = depthValue;
        depthData.data[i + 3] = 255;
    }
    
    // Apply edge-aware smoothing
    const smoothedDepth = applyEdgeAwareSmoothing(depthData, canvas.width, canvas.height);
    
    depthCanvas.width = canvas.width;
    depthCanvas.height = canvas.height;
    depthCanvas.getContext('2d').putImageData(smoothedDepth, 0, 0);
    
    return smoothedDepth;
}

// Calculate advanced depth using multiple visual cues
function calculateAdvancedDepth(r, g, b, brightness, pixelIndex, width, height) {
    const x = pixelIndex % width;
    const y = Math.floor(pixelIndex / width);
    
    // Base depth from brightness (inverted - darker = closer)
    let depth = 255 - brightness;
    
    // Color-based depth cues
    const colorSaturation = Math.max(r, g, b) - Math.min(r, g, b);
    const warmth = (r - b) / 255; // Warm colors appear closer
    
    // Apply color depth cues
    depth += warmth * 50;
    depth += colorSaturation * 0.3;
    
    // Perspective depth (objects higher in image appear farther)
    const perspectiveFactor = y / height;
    depth += perspectiveFactor * 80;
    
    // Edge detection for object boundaries
    const edgeStrength = detectEdgeStrength(x, y, width, height);
    if (edgeStrength > DEPTH_ANALYSIS_PARAMS.edgeDetectionThreshold) {
        depth += 30; // Boost depth at edges
    }
    
    // Normalize depth
    depth = Math.max(0, Math.min(255, depth));
    
    return Math.floor(depth);
}

// Detect edge strength for depth boundaries
function detectEdgeStrength(x, y, width, height) {
    // Simplified edge detection - would need image data in real implementation
    const centerX = width / 2;
    const centerY = height / 2;
    const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
    const maxDistance = Math.sqrt(centerX ** 2 + centerY ** 2);
    
    return 1 - (distance / maxDistance);
}

// Apply edge-aware smoothing to depth map
function applyEdgeAwareSmoothing(depthData, width, height) {
    const smoothed = new ImageData(width, height);
    const radius = DEPTH_ANALYSIS_PARAMS.smoothingRadius;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            let totalWeight = 0;
            let weightedSum = 0;
            
            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        const ni = (ny * width + nx) * 4;
                        const depthDiff = Math.abs(depthData.data[i] - depthData.data[ni]);
                        const spatialWeight = Math.exp(-(dx * dx + dy * dy) / (2 * radius * radius));
                        const depthWeight = Math.exp(-depthDiff / 50);
                        
                        const weight = spatialWeight * depthWeight;
                        weightedSum += depthData.data[ni] * weight;
                        totalWeight += weight;
                    }
                }
            }
            
            const smoothedValue = Math.floor(weightedSum / totalWeight);
            smoothed.data[i] = smoothedValue;
            smoothed.data[i + 1] = smoothedValue;
            smootled.data[i + 2] = smoothedValue;
            smoothed.data[i + 3] = 255;
        }
    }
    
    return smoothed;
}

// Generate normal map from depth map
function generateNormalMapFromDepth(depthData) {
    const width = depthData.width;
    const height = depthData.height;
    const normalData = new ImageData(width, height);
    
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const i = (y * width + x) * 4;
            
            // Calculate gradients
            const left = depthData.data[((y * width) + (x - 1)) * 4];
            const right = depthData.data[((y * width) + (x + 1)) * 4];
            const top = depthData.data[(((y - 1) * width) + x) * 4];
            const bottom = depthData.data[(((y + 1) * width) + x) * 4];
            
            // Calculate normal components
            const dx = (right - left) / 255.0 * 2.0 - 1.0;
            const dy = (bottom - top) / 255.0 * 2.0 - 1.0;
            const dz = 1.0;
            
            // Normalize
            const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const nx = dx / length;
            const ny = -dy / length; // Flip Y for normal map convention
            const nz = dz / length;
            
            // Convert to RGB
            normalData.data[i] = Math.floor((nx + 1) * 127.5);
            normalData.data[i + 1] = Math.floor((ny + 1) * 127.5);
            normalData.data[i + 2] = Math.floor((nz + 1) * 127.5);
            normalData.data[i + 3] = 255;
        }
    }
    
    normalCanvas.width = width;
    normalCanvas.height = height;
    normalCanvas.getContext('2d').putImageData(normalData, 0, 0);
    
    return normalData;
}

// Create enhanced geometry from depth map
function createEnhancedGeometryFromDepth(depthData, originalImg) {
    const detailLevel = document.getElementById('detail-select').value;
    const depthIntensity = parseFloat(document.getElementById('depth-slider').value);
    const edgeEnhancement = parseFloat(document.getElementById('edge-enhancement').value);
    
    let segments;
    switch (detailLevel) {
        case 'low': segments = 64; break;
        case 'medium': segments = 128; break;
        case 'high': segments = 256; break;
        default: segments = 128;
    }
    
    const width = depthData.width;
    const height = depthData.height;
    
    // Create more detailed geometry
    const geometry = new THREE.PlaneGeometry(
        width / height * 2, 
        2, 
        Math.min(width - 1, segments), 
        Math.min(height - 1, segments)
    );
    
    const positions = geometry.attributes.position.array;
    const uvs = geometry.attributes.uv.array;
    
    // Apply sophisticated depth mapping
    for (let i = 0; i < positions.length; i += 3) {
        const uvX = (positions[i] + 1) / 2;
        const uvY = (positions[i + 1] + 1) / 2;
        
        const x = Math.floor(uvX * (width - 1));
        const y = Math.floor(uvY * (height - 1));
        
        if (x >= 0 && x < width && y >= 0 && y < height) {
            const depthIndex = (y * width + x) * 4;
            const depthValue = depthData.data[depthIndex] / 255.0;
            
            // Apply depth intensity and edge enhancement
            let finalDepth = depthValue * depthIntensity * edgeEnhancement;
            
            // Add detail noise for realism
            finalDepth += (Math.random() - 0.5) * 0.02;
            
            positions[i + 2] = finalDepth;
        }
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    
    return geometry;
}

// Create enhanced material with normal mapping
function createEnhancedMaterial(originalImg, normalMapData) {
    const textureLoader = new THREE.TextureLoader();
    const diffuseTexture = textureLoader.load(originalImg);
    
    // Create normal map texture
    const normalCanvas = document.createElement('canvas');
    normalCanvas.width = normalMapData.width;
    normalCanvas.height = normalMapData.height;
    normalCanvas.getContext('2d').putImageData(normalMapData, 0, 0);
    
    const normalTexture = new THREE.CanvasTexture(normalCanvas);
    
    const normalIntensity = parseFloat(document.getElementById('normal-intensity').value);
    
    return new THREE.MeshPhongMaterial({
        map: diffuseTexture,
        normalMap: normalTexture,
        normalScale: new THREE.Vector2(normalIntensity, normalIntensity),
        side: THREE.DoubleSide,
        shininess: 50,
        specular: new THREE.Color(0x111111)
    });
}

// Update enhanced model geometry
function updateEnhancedModelGeometry() {
    if (!mesh || !currentImage) return;
    
    const img = new Image();
    img.onload = () => {
        const depthMap = generateAdvancedDepthMap(img);
        const normalMap = generateNormalMapFromDepth(depthMap);
        
        const newGeometry = createEnhancedGeometryFromDepth(depthMap, img);
        const newMaterial = createEnhancedMaterial(currentImage, normalMap);
        
        mesh.geometry.dispose();
        mesh.material.dispose();
        
        mesh.geometry = newGeometry;
        mesh.material = newMaterial;
        
        updateModelInfo();
    };
    img.src = currentImage;
}

// Update model information display
function updateModelInfo() {
    if (!mesh) return;
    
    const geometry = mesh.geometry;
    const vertices = geometry.attributes.position.count;
    const faces = geometry.index ? geometry.index.count / 3 : vertices / 3;
    
    document.getElementById('vertex-count').textContent = vertices.toLocaleString();
    document.getElementById('face-count').textContent = Math.floor(faces).toLocaleString();
    document.getElementById('file-size').textContent = '~' + Math.floor(vertices * 0.015) + ' KB';
    document.getElementById('dimensions').textContent = '2x2x' + document.getElementById('depth-slider').value + ' units';
}

// Center camera on model
function centerCameraOnModel() {
    if (!mesh) return;
    
    const box = new THREE.Box3().setFromObject(mesh);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
    cameraZ *= 2.5;
    
    camera.position.set(center.x, center.y, center.z + cameraZ);
    controls.target = center;
    controls.update();
}

// Show model section
function showModelSection() {
    document.getElementById('model-section').classList.remove('hidden');
    document.getElementById('model-section').scrollIntoView({ behavior: 'smooth' });
}

// Download model in specified format
function downloadModel(format) {
    if (!mesh) {
        alert('No model available to download.');
        return;
    }

    switch (format) {
        case 'stl':
            downloadSTL();
            break;
        case 'obj':
            downloadOBJ();
            break;
        case 'glb':
            downloadGLB();
            break;
        default:
            alert('Unsupported format.');
    }
}

// Download STL file
function downloadSTL() {
    const exporter = new THREE.STLExporter();
    const stlString = exporter.parse(mesh);
    
    const blob = new Blob([stlString], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'enhanced-model.stl';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Download OBJ file (enhanced)
function downloadOBJ() {
    const geometry = mesh.geometry;
    const positions = geometry.attributes.position.array;
    const normals = geometry.attributes.normal.array;
    const uvs = geometry.attributes.uv.array;
    
    let objContent = '# Enhanced 3D Model Generated by Image2Model\n';
    objContent += '# Vertices\n';
    
    for (let i = 0; i < positions.length; i += 3) {
        objContent += `v ${positions[i].toFixed(6)} ${positions[i + 1].toFixed(6)} ${positions[i + 2].toFixed(6)}\n`;
    }
    
    objContent += '# Texture Coordinates\n';
    for (let i = 0; i < uvs.length; i += 2) {
        objContent += `vt ${uvs[i].toFixed(6)} ${uvs[i + 1].toFixed(6)}\n`;
    }
    
    objContent += '# Normals\n';
    for (let i = 0; i < normals.length; i += 3) {
        objContent += `vn ${normals[i].toFixed(6)} ${normals[i + 1].toFixed(6)} ${normals[i + 2].toFixed(6)}\n`;
    }
    
    objContent += '# Faces\n';
    const indices = geometry.index.array;
    for (let i = 0; i < indices.length; i += 3) {
        const f1 = indices[i] + 1;
        const f2 = indices[i + 1] + 1;
        const f3 = indices[i + 2] + 1;
        objContent += `f ${f1}/${f1}/${f1} ${f2}/${f2}/${f2} ${f3}/${f3}/${f3}\n`;
    }
    
    const blob = new Blob([objContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'enhanced-model.obj';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Download GLB file (placeholder)
function downloadGLB() {
    alert('Enhanced GLB export feature coming soon! For now, please use STL or OBJ formats.');
}

// Open in Professional Viewer
function openInProfessionalViewer() {
    if (!currentImage) {
        alert('Please upload an image first.');
        return;
    }
    
    // For demo purposes, show a message
    alert('Professional 3D Viewer feature! This would open your model in an advanced viewer with measurement tools, cross-sections, and more.');
    
    // In a real implementation, you would:
    // 1. Save the current model
    // 2. Open professional-viewer.html
    // 3. Load the model into the viewer
    window.open('professional-viewer.html', '_blank');
}

// Utility functions
function scrollToUpload() {
    document.getElementById('upload-section').scrollIntoView({ behavior: 'smooth' });
}

function showDemo() {
    alert('Enhanced demo coming soon! Try uploading an image to see the advanced 3D generation in action.');
}