// Global variables
let currentImage = null;
let currentModel = null;
let scene, camera, renderer, controls;
let mesh = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeUploadZone();
    initialize3DViewer();
    initializeControls();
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
            generate3DModel();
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
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xffffff, 0.4);
    pointLight.position.set(-10, -10, -5);
    scene.add(pointLight);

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
            updateModelGeometry();
        }
    });

    // Smoothness slider
    document.getElementById('smooth-slider').addEventListener('input', (e) => {
        if (mesh) {
            updateModelGeometry();
        }
    });

    // Detail level select
    document.getElementById('detail-select').addEventListener('change', (e) => {
        if (mesh) {
            updateModelGeometry();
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

// Generate 3D model from image
function generate3DModel() {
    showProcessingOverlay();
    
    // Simulate processing steps
    const steps = [
        { progress: 20, text: 'Analyzing image structure...' },
        { progress: 40, text: 'Generating depth map...' },
        { progress: 60, text: 'Creating 3D mesh...' },
        { progress: 80, text: 'Applying textures...' },
        { progress: 100, text: 'Finalizing model...' }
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
                create3DModel();
                showModelSection();
            }, 500);
        }
    }, 800);
}

// Show processing overlay
function showProcessingOverlay() {
    document.getElementById('processing-overlay').classList.remove('hidden');
}

// Hide processing overlay
function hideProcessingOverlay() {
    document.getElementById('processing-overlay').classList.add('hidden');
}

// Create 3D model from image
function create3DModel() {
    if (mesh) {
        scene.remove(mesh);
    }

    const img = new Image();
    img.onload = () => {
        const geometry = createGeometryFromImage(img);
        const material = createMaterialFromImage(img);
        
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

// Create geometry from image
function createGeometryFromImage(img) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Resize canvas to manageable size
    const maxSize = 256;
    const scale = Math.min(maxSize / img.width, maxSize / img.height);
    canvas.width = Math.floor(img.width * scale);
    canvas.height = Math.floor(img.height * scale);
    
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
    const detailLevel = document.getElementById('detail-select').value;
    const depthIntensity = parseFloat(document.getElementById('depth-slider').value);
    const smoothness = parseFloat(document.getElementById('smooth-slider').value);
    
    let segments;
    switch (detailLevel) {
        case 'low': segments = 32; break;
        case 'medium': segments = 64; break;
        case 'high': segments = 128; break;
        default: segments = 64;
    }
    
    const geometry = new THREE.PlaneGeometry(
        canvas.width / canvas.height * 2, 
        2, 
        Math.min(canvas.width, segments), 
        Math.min(canvas.height, segments)
    );
    
    // Apply depth based on image brightness
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const positions = geometry.attributes.position.array;
    
    for (let i = 0; i < positions.length; i += 3) {
        const x = (positions[i] + 1) / 2 * canvas.width;
        const y = (positions[i + 1] + 1) / 2 * canvas.height;
        
        if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
            const pixelIndex = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
            const brightness = (imageData.data[pixelIndex] + imageData.data[pixelIndex + 1] + imageData.data[pixelIndex + 2]) / 3;
            const depth = (brightness / 255) * depthIntensity;
            
            positions[i + 2] = depth;
        }
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    
    return geometry;
}

// Create material from image
function createMaterialFromImage(img) {
    const texture = new THREE.TextureLoader().load(currentImage);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    
    return new THREE.MeshPhongMaterial({
        map: texture,
        side: THREE.DoubleSide,
        shininess: 30
    });
}

// Update model geometry based on controls
function updateModelGeometry() {
    if (!mesh || !currentImage) return;
    
    const img = new Image();
    img.onload = () => {
        const newGeometry = createGeometryFromImage(img);
        mesh.geometry.dispose();
        mesh.geometry = newGeometry;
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
    document.getElementById('file-size').textContent = '~' + Math.floor(vertices * 0.012) + ' KB';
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
    link.download = 'model.stl';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Download OBJ file (simplified)
function downloadOBJ() {
    const geometry = mesh.geometry;
    const positions = geometry.attributes.position.array;
    const normals = geometry.attributes.normal.array;
    const uvs = geometry.attributes.uv.array;
    
    let objContent = '# Generated by Image2Model\n';
    objContent += '# Vertices\n';
    
    for (let i = 0; i < positions.length; i += 3) {
        objContent += `v ${positions[i]} ${positions[i + 1]} ${positions[i + 2]}\n`;
    }
    
    objContent += '# Texture Coordinates\n';
    for (let i = 0; i < uvs.length; i += 2) {
        objContent += `vt ${uvs[i]} ${uvs[i + 1]}\n`;
    }
    
    objContent += '# Normals\n';
    for (let i = 0; i < normals.length; i += 3) {
        objContent += `vn ${normals[i]} ${normals[i + 1]} ${normals[i + 2]}\n`;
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
    link.download = 'model.obj';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Download GLB file (placeholder - would need GLTFExporter)
function downloadGLB() {
    alert('GLB export feature coming soon! For now, please use STL or OBJ formats.');
}

// Utility functions
function scrollToUpload() {
    document.getElementById('upload-section').scrollIntoView({ behavior: 'smooth' });
}

function showDemo() {
    alert('Demo video coming soon! Try uploading an image to see the magic in action.');
}

// Add some sample functionality for demonstration
setTimeout(() => {
    console.log('Image2Model ready! Upload an image to start creating 3D models.');
}, 1000);