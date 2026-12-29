
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
/* =========================================
   FYNIX DIGITAL — INTERACTION ENGINE
========================================= */

const motionQuery = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

const finePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
);

let reducedMotion = motionQuery.matches;

/* =========================================
   CUSTOM CURSOR
========================================= */

function initCursor() {

    const cursor = document.querySelector('.custom-cursor');
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');

    if (!cursor || !dot || !ring) return;
    if (!finePointer.matches || reducedMotion) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let ringX = mouseX;
    let ringY = mouseY;

    let active = false;
    let frameId = null;

    function animate() {

        if (!active) {
            frameId = null;
            return;
        }

        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;

        dot.style.transform =
            `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

        ring.style.transform =
            `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

        frameId = requestAnimationFrame(animate);
    }

    function hideCursor() {

        active = false;

        cursor.classList.remove(
            'is-visible',
            'is-hovering'
        );

        document.body.classList.remove('cursor-enabled');

        if (frameId !== null) {
            cancelAnimationFrame(frameId);
            frameId = null;
        }
    }

    window.addEventListener('pointermove', (event) => {

        if (
            event.pointerType !== 'mouse' ||
            document.querySelector('dialog[open]') ||
            reducedMotion
        ) {
            hideCursor();
            return;
        }

        mouseX = event.clientX;
        mouseY = event.clientY;

        if (!active) {

            ringX = mouseX;
            ringY = mouseY;
            active = true;

            cursor.classList.add('is-visible');
            document.body.classList.add('cursor-enabled');

        }

        const interactive =
            event.target instanceof Element &&
            event.target.closest('a, button, input, textarea');

        cursor.classList.toggle(
            'is-hovering',
            Boolean(interactive)
        );

        if (frameId === null) {
            frameId = requestAnimationFrame(animate);
        }

    }, { passive: true });

    document.documentElement.addEventListener(
        'pointerleave',
        hideCursor
    );

    window.addEventListener('blur', hideCursor);

    document.addEventListener(
        'fynix:modal-open',
        hideCursor
    );

    motionQuery.addEventListener('change', hideCursor);
}

/* =========================================
   REVEAL ANIMATIONS
========================================= */

function initReveal() {

    const elements = document.querySelectorAll('.reveal');

    if (reducedMotion || !('IntersectionObserver' in window)) {

        elements.forEach(element => {
            element.classList.add('is-visible');
        });

        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add('is-visible');

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.08,
            rootMargin: '0px 0px -15px 0px'
        }
    );

    document.body.classList.add('js-ready');

    elements.forEach(element => {

        observer.observe(element);

    });

    motionQuery.addEventListener('change', (event) => {

        if (event.matches) {

            observer.disconnect();

            elements.forEach(element => {
                element.classList.add('is-visible');
            });

            document.body.classList.remove('js-ready');

        }

    });
}

/* =========================================
   HEADER AND SCROLL
========================================= */

function initScroll() {

    const header = document.querySelector('.header');
    const progress = document.querySelector('.scroll-progress');

    const sections = document.querySelectorAll(
        'main section[id]'
    );

    const links = document.querySelectorAll(
        '.navigation a'
    );

    let scheduled = false;

    function update() {

        const scrollY = window.scrollY;

        const scrollable = Math.max(
            1,
            document.documentElement.scrollHeight -
            window.innerHeight
        );

        if (progress) {

            const ratio = Math.min(1, scrollY / scrollable);

            progress.style.transform = `scaleX(${ratio})`;

        }

        header?.classList.toggle(
            'is-scrolled',
            scrollY > 50
        );

        let currentSection = 'home';

        sections.forEach(section => {

            if (
                section.getBoundingClientRect().top <
                window.innerHeight * 0.4
            ) {
                currentSection = section.id;
            }

        });

        links.forEach(link => {

            link.classList.toggle(
                'is-active',
                link.getAttribute('href') === `#${currentSection}`
            );

        });

        scheduled = false;
    }

    window.addEventListener('scroll', () => {

        if (!scheduled) {

            scheduled = true;
            requestAnimationFrame(update);

        }

    }, { passive: true });

    window.addEventListener('resize', update);

    update();
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

function initMenu() {

    const button = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.navigation');

    if (!button || !navigation) return;

    function closeMenu() {

        button.classList.remove('is-open');
        navigation.classList.remove('is-open');

        button.setAttribute('aria-expanded', 'false');
    }

    button.addEventListener('click', () => {

        const isOpen = button.classList.toggle('is-open');

        navigation.classList.toggle('is-open', isOpen);

        button.setAttribute(
            'aria-expanded',
            String(isOpen)
        );

    });

    navigation.querySelectorAll('a').forEach(link => {

        link.addEventListener('click', closeMenu);

    });

    window.addEventListener('resize', () => {

        if (window.innerWidth > 700) {
            closeMenu();
        }

    });

    document.addEventListener('keydown', (event) => {

        if (event.key === 'Escape') {
            closeMenu();
        }

    });
}

/* =========================================
   PROJECT HOVER
========================================= */

function initProjectCards() {

    const cards =
        document.querySelectorAll('.project-card');

    cards.forEach(card => {

        const art = card.querySelector('.project-art');

        if (!art) return;

        let frame = 0;

        function resetCard() {

            cancelAnimationFrame(frame);
            frame = 0;

            card.classList.remove('is-tilting');

            card.style.setProperty('--tilt-x', '0deg');
            card.style.setProperty('--tilt-y', '0deg');

            card.style.setProperty('--product-x', '0px');
            card.style.setProperty('--product-y', '0px');

            card.style.setProperty('--text-x', '0px');
            card.style.setProperty('--text-y', '0px');

            art.style.setProperty('--pointer-x', '50%');
            art.style.setProperty('--pointer-y', '50%');
        }

        card.addEventListener('pointermove', event => {

            if (
                !finePointer.matches ||
                reducedMotion ||
                event.pointerType === 'touch'
            ) return;

            cancelAnimationFrame(frame);

            frame = requestAnimationFrame(() => {

                const rect =
                    art.getBoundingClientRect();

                if (!rect.width || !rect.height) return;

                const x = Math.max(
                    -1,
                    Math.min(
                        1,
                        (event.clientX - rect.left)
                        / rect.width * 2 - 1
                    )
                );

                const y = Math.max(
                    -1,
                    Math.min(
                        1,
                        (event.clientY - rect.top)
                        / rect.height * 2 - 1
                    )
                );

                card.classList.add('is-tilting');

                // Наклон карточки

                card.style.setProperty(
                    '--tilt-x', `${-y * 6}deg`
                );

                card.style.setProperty(
                    '--tilt-y', `${x * 8}deg`
                );

                // Движение продукта

                card.style.setProperty(
                    '--product-x', `${x * 24}px`
                );

                card.style.setProperty(
                    '--product-y', `${y * 18}px`
                );

                // Движение названия

                card.style.setProperty(
                    '--text-x', `${-x * 8}px`
                );

                card.style.setProperty(
                    '--text-y', `${-y * 5}px`
                );

                // Свет вслед за курсором

                art.style.setProperty(
                    '--pointer-x', `${(x + 1) * 50}%`
                );

                art.style.setProperty(
                    '--pointer-y', `${(y + 1) * 50}%`
                );

            });

        });

        card.addEventListener('pointerleave', resetCard);
        card.addEventListener('pointercancel', resetCard);

        window.addEventListener('blur', resetCard);

        document.addEventListener(
            'fynix:modal-open',
            resetCard
        );

    });

}

/* =========================================
   SERVICE CONTENT
========================================= */

const services = {

    marketplace: {

        title: 'Marketplace Design',

        description:
            'Thoughtful product visuals that communicate value and create a recognizable visual identity.',

        features: [
            'Product cover and gallery design',
            'Commercial infographics',
            'Product presentation systems',
            'Visual identity for online stores'
        ]

    },

    gaming: {

        title: 'Gaming Visuals',

        description:
            'Expressive visual identities that give gaming projects their own atmosphere and character.',

        features: [
            'Game mode and server artwork',
            'Promotional graphics',
            'Game interface concepts',
            'Visual identity systems'
        ]

    },

    roblox: {

        title: 'Roblox Development',

        description:
            'Original interactive worlds, developed from concept through gameplay and visual presentation.',

        features: [
            'Original game concepts',
            'Environment and world design',
            'Gameplay systems and interaction',
            'User interface development'
        ]

    },

    web: {

        title: 'Web Experiences',

        description:
            'Immersive digital experiences where design, motion and technology work together.',

        features: [
            'Website design and development',
            'Interactive 3D experiences',
            'Motion and scroll animations',
            'Responsive layouts'
        ]

    }

};

/* =========================================
   MODAL WINDOWS
========================================= */

function initModals() {

    const serviceModal = document.querySelector('#service-modal');
    const contactModal = document.querySelector('#contact-modal');

    const title = document.querySelector('#modal-service-title');
    const description = document.querySelector('#modal-service-description');
    const features = document.querySelector('#modal-service-features');

    if (!serviceModal || !contactModal) return;

    let previousFocus = null;

    function openModal(modal) {

        if (!document.querySelector('dialog[open]')) {
            previousFocus = document.activeElement;
        }

        document.querySelectorAll('dialog[open]').forEach(dialog => {

            if (dialog !== modal) {
                dialog.close();
            }

        });

        if (!modal.open) {
            modal.showModal();
        }

        document.body.classList.add('modal-open');

        document.dispatchEvent(
            new Event('fynix:modal-open')
        );
    }

    document.querySelectorAll('[data-service]').forEach(button => {

        button.addEventListener('click', () => {

            const service = services[button.dataset.service];

            if (!service) return;

            title.textContent = service.title;
            description.textContent = service.description;

            features.replaceChildren();

            service.features.forEach(feature => {

                const item = document.createElement('li');

                item.textContent = feature;

                features.appendChild(item);

            });

            openModal(serviceModal);

        });

    });

    document.querySelectorAll('[data-contact]').forEach(button => {

        button.addEventListener('click', () => {

            openModal(contactModal);

        });

    });

    document.querySelectorAll('.modal').forEach(modal => {

        modal.querySelector('[data-close]')?.addEventListener(
            'click',
            () => modal.close()
        );

        modal.addEventListener('click', event => {

            if (event.target === modal) {

                const rect = modal.getBoundingClientRect();

                const outside =
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;

                if (outside) modal.close();

            }

        });

        modal.addEventListener('close', () => {

            if (!document.querySelector('dialog[open]')) {

                document.body.classList.remove('modal-open');

                if (previousFocus instanceof HTMLElement) {
                    previousFocus.focus();
                }

                previousFocus = null;

            }

        });

    });
}

/* =========================================
   PROJECT BRIEF
========================================= */

function initContactForm() {
    const form = document.querySelector('#project-form');
    const status = document.querySelector('#form-status');
    if (!form || !status) return;

    let lastSubmissionAt = 0;
    form.addEventListener('submit', async event => {
        event.preventDefault();
        status.textContent = '';

        const data = new FormData(form);
        if (String(data.get('company_website') || '').trim()) return;

        if (Date.now() - lastSubmissionAt < 15000) {
            status.textContent = 'Please wait a moment before preparing another brief.';
            return;
        }

        const payload = {
            name: String(data.get('name') || '').trim(),
            email: String(data.get('email') || '').trim(),
            service: String(data.get('service') || '').trim(),
            message: String(data.get('message') || '').trim()
        };
        const brief = [
            'FYNIX DIGITAL — NEW PROJECT',
            '',
            `Name: ${payload.name}`,
            `Email: ${payload.email}`,
            `Service: ${payload.service}`,
            '',
            'Project details:',
            payload.message
        ].join('\n');

        const endpoint = form.dataset.endpoint?.trim();
        if (endpoint) {
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error(`Contact endpoint returned ${response.status}`);
                lastSubmissionAt = Date.now();
                form.reset();
                status.textContent = 'Your project brief was sent successfully.';
                return;
            } catch (error) {
                console.error('FYNIX contact form delivery failed:', error);
                status.textContent = 'The brief could not be sent. Please try again later.';
                return;
            }
        }

        try {
            await navigator.clipboard.writeText(brief);
            lastSubmissionAt = Date.now();
            status.textContent = 'Project brief copied. Online delivery is not configured yet.';
        } catch {
            status.textContent = 'Clipboard access is unavailable. Please copy your project details manually.';
        }
    });
}
/* =========================================
   THREE.JS — CINEMATIC SCENE
========================================= */

function initWorld() {

    const container = document.querySelector('#world-canvas');

    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        36,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    camera.position.set(0, 0, 13);

    let renderer;

    try {

        renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'low-power'
        });

    } catch (error) {

        console.warn(
            'FYNIX DIGITAL: WebGL is unavailable.',
            error
        );

        return;
    }

    renderer.setPixelRatio(
        Math.min(
            window.devicePixelRatio || 1,
            window.innerWidth < 700 ? 1 : 1.35
        )
    );

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;

    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    
   /* FYNIX — CINEMATIC LIGHTING */

const ambient = new THREE.AmbientLight(

    0xc7e4e6,

    0.45

);

scene.add(ambient);


// Главный источник света.

const keyLight = new THREE.DirectionalLight(

    0xf2ffff,

    2.5

);

keyLight.position.set(-4, 6, 8);

scene.add(keyLight);


// Бирюзовый боковой свет.

const tealLight = new THREE.PointLight(

    0x62dccb,

    35,

    25

);

tealLight.position.set(5, 1, 3);

scene.add(tealLight);


// Контурное освещение.

const rimLight = new THREE.PointLight(

    0xc5efff,

    45,

    25

);

rimLight.position.set(-3, -2, -4);

scene.add(rimLight);


// Нижняя подсветка.

const lowerLight = new THREE.PointLight(

    0x187e88,

    25,

    20

);

lowerLight.position.set(0, -5, 3);

scene.add(lowerLight);

    // Мягкий бирюзовый блик, следующий за курсором.
    const cursorLight = new THREE.PointLight(0x36e6b5, 18, 12, 2);
    cursorLight.position.set(0, 0, 4);
    scene.add(cursorLight);

    /* MATERIALS */

    const chromeMaterial = new THREE.MeshStandardMaterial({

        color: 0xc8c9d6,

        metalness: 1,

        roughness: 0.19,

        envMapIntensity: 2.2

    });

    const darkMaterial = new THREE.MeshStandardMaterial({

        color: 0x202c2d,

        metalness: 0.94,

        roughness: 0.24,

        envMapIntensity: 1.4

    });

    const accentMaterial = new THREE.MeshStandardMaterial({

        color: 0x35d6b3,

        metalness: 0.85,

        roughness: 0.18,

        emissive: 0x087b64,

        emissiveIntensity: 0.35

    });

    /* =====================================
       ORIGINAL FYNIX SCULPTURE
    ===================================== */

    const sculpture = new THREE.Group();

    scene.add(sculpture);

    /* CURVED METALLIC BLADES */

    function createBlade(length, width) {

        const shape = new THREE.Shape();

        shape.moveTo(0, -length * 0.48);

        shape.bezierCurveTo(
            width * 0.8, -length * 0.3,
            width * 1.25, length * 0.1,
            width * 0.3, length * 0.5
        );

        shape.bezierCurveTo(
            width * 0.15, length * 0.22,
            -width * 0.5, length * 0.05,
            -width * 0.4, -length * 0.15
        );

        shape.quadraticCurveTo(
            -width * 0.15, -length * 0.35,
            0, -length * 0.48
        );

        const geometry = new THREE.ExtrudeGeometry(
            shape,
            {
                depth: 0.2,
                bevelEnabled: true,
                bevelSize: 0.07,
                bevelThickness: 0.07,
                bevelSegments: 3,
                curveSegments: 24
            }
        );

        geometry.center();

        return geometry;
    }

    const blades = new THREE.Group();

    sculpture.add(blades);

    const mainBladeGeometry = createBlade(4.4, 1.2);

    for (let i = 0; i < 3; i++) {

        const blade = new THREE.Mesh(
            mainBladeGeometry,
            chromeMaterial
        );

        const angle = i * Math.PI * 2 / 3;

        blade.position.set(
            Math.cos(angle) * 0.68,
            Math.sin(angle) * 0.68,
            0
        );

        blade.rotation.set(
            0.22,
            0.35,
            angle + 0.25
        );

        blades.add(blade);

    }

    /* INNER ENERGY CORE */

    const core = new THREE.Mesh(

        new THREE.IcosahedronGeometry(0.65, 1),

        accentMaterial

    );

    sculpture.add(core);

    /* SURROUNDING METALLIC STRUCTURES */

    const orbitGroup = new THREE.Group();

    sculpture.add(orbitGroup);

    const orbitGeometry = new THREE.TorusGeometry(
        2.45,
        0.035,
        8,
        100,
        Math.PI * 1.65
    );

    const orbitOne = new THREE.Mesh(
        orbitGeometry,
        chromeMaterial
    );

    orbitOne.rotation.set(
        0.85,
        0.35,
        0
    );

    orbitGroup.add(orbitOne);

    const orbitTwo = new THREE.Mesh(
        orbitGeometry,
        darkMaterial
    );

    orbitTwo.scale.setScalar(1.13);

    orbitTwo.rotation.set(
        -0.75,
        0.8,
        0.6
    );

    orbitGroup.add(orbitTwo);

    /* FLOATING FRAGMENTS */

    const fragments = [];
    const fragmentGeometry = new THREE.IcosahedronGeometry(0.09, 0);

    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 2.8 + (i % 3) * 0.24;
        const material = new THREE.MeshStandardMaterial({
            color: 0x8ddfd0,
            emissive: 0x0b705c,
            emissiveIntensity: 0.45,
            metalness: 0.7,
            roughness: 0.28
        });
        const mesh = new THREE.Mesh(fragmentGeometry, material);
        mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.72, (i % 2 ? 1 : -1) * 0.25);
        mesh.userData.glowPhase = i * 0.7;
        mesh.userData.hasEmissive = true;
        mesh.userData.baseEmissive = material.emissiveIntensity;
        sculpture.add(mesh);
        fragments.push({
            mesh, angle,
            speed: (i % 2 ? 1 : -1) * (0.08 + i * 0.004),
            floatSpeed: 0.5 + i * 0.07, floatPhase: i * 0.8, floatAmplitude: 0.12,
            orbitRadiusX: radius, orbitRadiusY: radius * 0.72,
            orbitTilt: (i % 2 ? 1 : -1) * 0.16,
            depthOffset: (i % 2 ? 1 : -1) * 0.25,
            rotationOffsetX: mesh.rotation.x, rotationOffsetY: mesh.rotation.y, rotationOffsetZ: mesh.rotation.z,
            rotationSpeedX: 0.12 + i * 0.01, rotationSpeedY: 0.16 + i * 0.012, rotationSpeedZ: 0.1,
            scaleSpeed: 1.1 + i * 0.05, scalePhase: i * 0.55,
            baseScale: 0.8 + (i % 3) * 0.1, scaleAmplitude: 0.18
        });
    }

    const energyConnections = [];
    const energyWaveGeometry = new THREE.TorusGeometry(0.82, 0.018, 8, 96);
    const energyWaveMaterial = new THREE.MeshBasicMaterial({ color: 0x36e6b5, transparent: true, opacity: 0, depthWrite: false });
    const energyWave = new THREE.Mesh(energyWaveGeometry, energyWaveMaterial);
    energyWave.rotation.x = Math.PI / 2;
    sculpture.add(energyWave);
    const energyWaveMaterial2 = energyWaveMaterial.clone();
    const energyWave2 = new THREE.Mesh(energyWaveGeometry, energyWaveMaterial2);
    energyWave2.rotation.set(Math.PI / 2, 0.7, 0.35);
    sculpture.add(energyWave2);

    fragments.forEach((fragment) => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
        const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x36e6b5, transparent: true, opacity: 0.2, depthWrite: false }));
        line.frustumCulled = false;
        sculpture.add(line);
        energyConnections.push({ line, fragment });
    });


    
/* =====================================
   FYNIX PHOENIX CORE — GLB MODEL
===================================== */

// Сохраняем старую композицию
// на случай ошибки загрузки.

const oldSculptureParts =
    [...sculpture.children];

const loader = new GLTFLoader();

const phoenixUrl = new URL(
    './models/FYNIX_Phoenix_Core.glb',
    document.baseURI
).href;

let phoenixModel = null;

/* =========================================
   PHOENIX — CINEMATIC ASSEMBLY
========================================= */

let phoenixParts = [];
let phoenixAssemblyStart = 0;
/* =========================================
   PHOENIX — ORBITAL MECHANISM
========================================= */

let phoenixOrbitGroups = null;
let phoenixOrbitLastFrame = null;

function initPhoenixOrbits() {

    const model = phoenixModel;

    if (!model || phoenixOrbitGroups) return;

    const parts = [...model.children];

    phoenixOrbitGroups = [];

    const configurations = [
        {
            number: 1,
            axis: new THREE.Vector3(
                0.214, 0.347, -0.913
            ).normalize(),
            speed: 0.63
        },
        {
            number: 2,
            axis: new THREE.Vector3(
                0.419, -0.501, -0.757
            ).normalize(),
            speed: -0.38
        }
    ];

    configurations.forEach((config) => {

        const group = new THREE.Group();

        group.name = `Phoenix_Orbit_${config.number}`;

        const orbitParts = parts.filter((part) => {

            const name = part.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, ' ');

            return name.startsWith(
                `orbit ${config.number} `
            );

        });

        if (!orbitParts.length) return;

        model.add(group);

        orbitParts.forEach((part) => {
            group.add(part);
        });

        phoenixOrbitGroups.push({
            group,
            axis: config.axis,
            speed: config.speed
        });

        console.log(
            `Phoenix Orbit ${config.number}:`,
            orbitParts.length,
            'parts connected'
        );

    });

}

function updatePhoenixOrbits(now) {

    if (
        !phoenixModel ||
        phoenixParts.length ||
        reducedMotion
    ) return;

    if (!phoenixOrbitGroups) {

        initPhoenixOrbits();

        phoenixOrbitLastFrame = now;

        return;

    }

    const delta = Math.min(
        (now - phoenixOrbitLastFrame) / 1000,
        0.05
    );

    phoenixOrbitLastFrame = now;

    phoenixOrbitGroups.forEach((orbit) => {

        orbit.group.rotateOnAxis(
            orbit.axis,
            delta * orbit.speed
        );

    });

}

/* =========================================
   PHOENIX CORE — LIVING ENERGY SYSTEM
========================================= */

let phoenixCorePulseMaterials = [];
let phoenixCoreLight = null;
let phoenixCorePulseStart = 0;

function initPhoenixCorePulse() {

    if (!phoenixModel || phoenixCorePulseMaterials.length) {
        return;
    }

    phoenixModel.traverse((child) => {

        if (!child.isMesh) return;

        const name = child.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ');

        // Работаем только с элементами реактора.
        if (!name.includes('reactor')) return;

        const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];

        const clonedMaterials = materials.map((material) => {

            if (!material) return material;

            const cloned = material.clone();

            if ('emissiveIntensity' in cloned) {

                phoenixCorePulseMaterials.push({
                    material: cloned,
                    originalIntensity: cloned.emissiveIntensity
                });

            }

            return cloned;

        });

        child.material = Array.isArray(child.material)
            ? clonedMaterials
            : clonedMaterials[0];

    });

    if (!phoenixCorePulseMaterials.length) {

        console.warn(
            'Phoenix Core: no reactor emissive materials found'
        );

        return;

    }

    // Мягкая подсветка центрального ядра.
    phoenixCoreLight = new THREE.PointLight(
        0x36e6b5,
        0.35,
        5,
        2
    );

    phoenixModel.add(phoenixCoreLight);

    phoenixCorePulseStart = performance.now();

    console.log(
        'Phoenix Core: living energy initialized',
        phoenixCorePulseMaterials.length,
        'materials connected'
    );

}

function updatePhoenixCorePulse(now) {

    if (
        !phoenixCorePulseMaterials.length ||
        reducedMotion
    ) {
        return;
    }

    const elapsed =
        (now - phoenixCorePulseStart) / 1000;

    // Плавная волна энергетического ядра.
    const pulse =
        (Math.sin(elapsed * 1.6) + 1) * 0.5;

    // Интенсивность свечения материалов.
    const materialPower =
    0.75 + pulse * 0.65;

    phoenixCorePulseMaterials.forEach((item) => {

        item.material.emissiveIntensity =
            item.originalIntensity * materialPower;

    });

    // Динамическая подсветка вокруг ядра.
    if (phoenixCoreLight) {

        phoenixCoreLight.intensity =
    0.25 + pulse * 0.55;

    }

}

function preparePhoenixAssembly(model) {

    if (reducedMotion) return;

    model.updateWorldMatrix(true, true);

    const center = model.worldToLocal(
        new THREE.Box3()
            .setFromObject(model)
            .getCenter(new THREE.Vector3())
    );

    phoenixParts = model.children.map((part) => {

        const partCenter = model.worldToLocal(
            new THREE.Box3()
                .setFromObject(part)
                .getCenter(new THREE.Vector3())
        );

        const name = part.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ');

        const finalPosition = part.position.clone();
        const finalScale = part.scale.clone();

        let delay = 0.25;

        if (name.includes('reactor')) {
            delay = 0;
        } else if (name.includes('armor panel')) {
            delay = 0.35;
        } else if (name.includes('orbit')) {
            delay = 0.9;
        } else if (name.includes('fragment')) {
            delay = 1.1;
        } else {
            delay = 0.65;
        }

        const startScale = finalScale.clone()
            .multiplyScalar(0.08);

        const startPosition = finalPosition.clone()
            .addScaledVector(
                partCenter.clone().sub(finalPosition),
                0.92
            )
            .addScaledVector(
                center.clone().sub(partCenter),
                0.5
            );

        startPosition.z -= 1.2;

        return {
            part,
            finalPosition,
            finalScale,
            startPosition,
            startScale,
            delay
        };

    });

    phoenixParts.forEach((item) => {
        item.part.position.copy(item.startPosition);
        item.part.scale.copy(item.startScale);
    });

    phoenixAssemblyStart = performance.now();

}

function updatePhoenixAssembly(now) {

    if (!phoenixParts.length) return;

    const elapsed =
        (now - phoenixAssemblyStart) / 1000;

    let finished = true;

    phoenixParts.forEach((item) => {

        const progress = THREE.MathUtils.clamp(
            (elapsed - item.delay) / 1.1,
            0,
            1
        );

        const ease = 1 - Math.pow(1 - progress, 4);

        item.part.position.lerpVectors(
            item.startPosition,
            item.finalPosition,
            ease
        );

        item.part.scale.lerpVectors(
            item.startScale,
            item.finalScale,
            ease
        );

        if (progress < 1) finished = false;

    });

    if (finished) finishPhoenixAssembly();

}

function finishPhoenixAssembly() {

    phoenixParts.forEach((item) => {

        item.part.position.copy(item.finalPosition);
        item.part.scale.copy(item.finalScale);

    });

    phoenixParts = [];

}

// Загружаем модель из Blender.

loader.load(

    phoenixUrl,

    (gltf) => {

        const model = gltf.scene;

        // Определяем размеры модели.

        const box =
            new THREE.Box3().setFromObject(model);

        const size =
            box.getSize(new THREE.Vector3());

        const center =
            box.getCenter(new THREE.Vector3());

        // Проверяем геометрию.

        if (!Number.isFinite(size.x) || size.x <= 0) {

            console.error(
                'Некорректный размер Phoenix Core'
            );

            return;
        }

        // Настраиваем масштаб.

        const targetWidth = 6.9;

        const scale = targetWidth / size.x;

        model.scale.setScalar(scale);

        // Перемещаем центр модели в начало координат.

        model.position.copy(
            center.multiplyScalar(-scale)
        );

        // Настраиваем отражения.

        model.traverse((child) => {

            if (child.isMesh) {

                const materials = Array.isArray(
                    child.material
                )
                    ? child.material
                    : [child.material];

                materials.forEach((material) => {

                    if (!material) return;

                    if ('envMapIntensity' in material) {

                        material.envMapIntensity = 0.9;
                    }

                    material.needsUpdate = true;

                });

            }

        });

        // Подключаем новую модель.

        sculpture.add(model);

       phoenixModel = model;

initPhoenixCorePulse();

preparePhoenixAssembly(model);
        // Скрываем старую композицию
        // только после успешной загрузки.

        oldSculptureParts.forEach((part) => {

            part.visible = false;

        });

        sculpture.rotation.set(0, 0, 0);

        renderer.render(scene, camera);

        console.log(
            'FYNIX Phoenix Core loaded successfully'
        );

    },

    undefined,

    (error) => {

        console.error(
            'Не удалось загрузить Phoenix Core:',
            error
        );

    }

);
    /* =====================================
       ATMOSPHERIC PARTICLES
    ===================================== */

    const particleCount =
        window.innerWidth < 700 ? 90 : 300;

    const particlePositions =
        new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {

        particlePositions[i * 3] =
            (Math.random() - 0.5) * 35;

        particlePositions[i * 3 + 1] =
            (Math.random() - 0.5) * 22;

        particlePositions[i * 3 + 2] =
            (Math.random() - 0.5) * 18;

    }

    const particleGeometry = new THREE.BufferGeometry();

    particleGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(particlePositions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({

        color: 0x77e8d1,

        size: 0.025,

        transparent: true,

        opacity: 0.45,

        depthWrite: false

    });

    const particles = new THREE.Points(
        particleGeometry,
        particleMaterial
    );

    scene.add(particles);

    /* =====================================
       OBJECT POSITIONING
    ===================================== */

    const pointer = {

        x: 0,
        y: 0

    };

    let baseX = 0;
    let baseY = 0;
    let baseScale = 1;

    function resize() {

        const width = window.innerWidth;
        const height = window.innerHeight;

        const mobile = width <= 700;

        camera.aspect = width / height;

        camera.updateProjectionMatrix();

        renderer.setPixelRatio(
            Math.min(
                window.devicePixelRatio || 1,
                mobile ? 1.15 : 1.5
            )
        );

        renderer.setSize(width, height);

        const halfWidth =
            Math.tan(
                THREE.MathUtils.degToRad(camera.fov / 2)
            ) * camera.position.z * camera.aspect;

        if (mobile) {

            baseX = 0;
            baseY = 1.5;

            baseScale = Math.min(0.67, halfWidth / 3.8);
            sculpture.scale.setScalar(baseScale);

        } else {

            baseX = halfWidth * 0.47;
            baseY = 0.15;

            baseScale = Math.min(1.05, halfWidth / 4.6);
            sculpture.scale.setScalar(baseScale);

        }

        sculpture.position.set(baseX, baseY, 0);

        renderer.render(scene, camera);
    }

    window.addEventListener(
        'resize',
        resize,
        { passive: true }
    );

    window.addEventListener(
        'pointermove',
        event => {

            if (reducedMotion) return;

            pointer.x =
                event.clientX / window.innerWidth * 2 - 1;

            pointer.y =
                -(event.clientY / window.innerHeight * 2 - 1);

            cursorLight.position.x = pointer.x * 5;
            cursorLight.position.y = pointer.y * 4;

        },
        { passive: true }
    );

    document.documentElement.addEventListener(
        'pointerleave',
        () => {

            pointer.x = 0;
            pointer.y = 0;

        }
    );

    /* =====================================
       ANIMATION LOOP
    ===================================== */

    const startTime = performance.now();

    let frameId = null;
    let previousTime = 0;

    const frameInterval = 1000 / 40;

    function animate(now) {

        frameId = null;

        if (document.hidden || reducedMotion) return;

        if (now - previousTime >= (window.innerWidth < 700 ? 1000 / 30 : frameInterval)) {

            const time = (now - startTime) * 0.001;

            previousTime = now;
updatePhoenixAssembly(now);
            updatePhoenixOrbits(now);
            updatePhoenixCorePulse(now);
            const scroll = Math.min(
                window.scrollY /
                Math.max(window.innerHeight, 1),
                4
            );

            /* CINEMATIC MOVEMENT */

            sculpture.rotation.x += (
                pointer.y * 0.18 +
                Math.sin(time * 0.3) * 0.12 -
                sculpture.rotation.x
            ) * 0.05;

            sculpture.rotation.y += (
    Math.sin(time * 0.4) * 0.22 +
    pointer.x * 0.3 +
    scroll * 0.1 -
    sculpture.rotation.y
) * 0.045;

            sculpture.rotation.z =
                Math.sin(time * 0.35) * 0.1 - scroll * 0.06;

            sculpture.scale.setScalar(baseScale * (1 - scroll * 0.08));

            sculpture.position.x += (
                baseX - scroll * 0.55 +
                pointer.x * 0.12 -
                sculpture.position.x
            ) * 0.04;

            sculpture.position.y += (
                baseY +
                Math.sin(time * 0.65) * 0.18 -
                scroll * 0.3 -
                sculpture.position.y
            ) * 0.04;

            /* CORE */

            core.rotation.x = time * 0.25;
            core.rotation.y = time * 0.4;

            const pulse =
                1 + Math.sin(time * 1.5) * 0.08;

            core.scale.setScalar(pulse);
            /* PHOENIX — ENERGY WAVE */

const waveProgress =
    (time * 0.35) % 1;

const waveScale =
    0.8 + waveProgress * 2.8;

energyWave.scale.setScalar(waveScale);

energyWaveMaterial.opacity =
    Math.sin(waveProgress * Math.PI) * 0.22;
    const waveProgress2 =
    (waveProgress + 0.5) % 1;

const waveScale2 =
    0.8 + waveProgress2 * 2.8;

energyWave2.scale.setScalar(waveScale2);

energyWaveMaterial2.opacity =
    Math.sin(waveProgress2 * Math.PI) * 0.12;

energyWave2.rotation.y += 0.001;

            /* ORBIT MOVEMENT */

            orbitGroup.rotation.z = time * 0.08;

            /* FRAGMENTS */

            
/* FRAGMENTS — FLOATING ANIMATION */

fragments.forEach(fragment => {

    const angle =
        fragment.angle +
        time * fragment.speed;

    const floatMotion =
        Math.sin(
            time * fragment.floatSpeed +
            fragment.floatPhase
        ) * fragment.floatAmplitude;

    fragment.mesh.position.set(

        Math.cos(angle) * fragment.orbitRadiusX,
Math.sin(angle) * fragment.orbitRadiusY,

       fragment.depthOffset +
Math.sin(angle) * fragment.orbitTilt +
floatMotion

    );

    const scalePulse =
    Math.sin(
        time * fragment.scaleSpeed +
        fragment.scalePhase
    );

const currentScale =
    fragment.baseScale +
    scalePulse * fragment.scaleAmplitude;

fragment.mesh.scale.setScalar(currentScale);
const glowPulse =
    (Math.sin(
        time * 1.6 +
        fragment.mesh.userData.glowPhase
    ) + 1) * 0.5;

if (fragment.mesh.userData.hasEmissive) {
    fragment.mesh.material.emissiveIntensity =
        fragment.mesh.userData.baseEmissive +
        glowPulse * 0.25;
}

    // Индивидуальное вращение каждого осколка.
    
fragment.mesh.rotation.x =
    fragment.rotationOffsetX +
    time * fragment.rotationSpeedX;

fragment.mesh.rotation.y =
    fragment.rotationOffsetY +
    time * fragment.rotationSpeedY;

fragment.mesh.rotation.z =
    fragment.rotationOffsetZ +
    time * fragment.rotationSpeedZ;

});
/* PHOENIX — UPDATE ENERGY CONNECTIONS */

energyConnections.forEach(connection => {
    const positions =
        connection.line.geometry.attributes.position;

    positions.setXYZ(
        0,
        core.position.x,
        core.position.y,
        core.position.z
    );

    positions.setXYZ(
        1,
        connection.fragment.mesh.position.x,
        connection.fragment.mesh.position.y,
        connection.fragment.mesh.position.z
    );

    positions.needsUpdate = true;

    connection.line.material.opacity =
        0.12 +
        (Math.sin(time * 1.6 +
            connection.fragment.mesh.userData.glowPhase) + 1) * 0.16;
});

            /* BACKGROUND */

            particles.rotation.y = time * 0.012;
            particles.rotation.x =
                Math.sin(time * 0.1) * 0.04;

            container.style.opacity = String(
                Math.max(0.55, 1 - scroll * 0.12)
            );

            renderer.render(scene, camera);
        }

        frameId = requestAnimationFrame(animate);
    }

    function startAnimation() {

        if (
            frameId === null &&
            !document.hidden &&
            !reducedMotion
        ) {

            frameId = requestAnimationFrame(animate);

        }

    }

    function stopAnimation() {

        if (frameId !== null) {

            cancelAnimationFrame(frameId);

            frameId = null;

        }

    }

    /* PERFORMANCE MANAGEMENT */

    document.addEventListener('visibilitychange', () => {

        if (document.hidden) {
            stopAnimation();
        } else {
            startAnimation();
        }

    });

    motionQuery.addEventListener('change', event => {

        reducedMotion = event.matches;

        if (reducedMotion) {
    stopAnimation();
    finishPhoenixAssembly();

            sculpture.rotation.set(0.15, 0.2, 0);

            renderer.render(scene, camera);

        } else {

            startAnimation();

        }

    });

    resize();

    startAnimation();

    console.log('FYNIX DIGITAL — 3D engine initialized.');

}

/* =========================================
   INITIALIZATION
========================================= */

function init() {

    motionQuery.addEventListener('change', event => {

        reducedMotion = event.matches;

    });

    initCursor();
    initReveal();
    initScroll();
    initMenu();
    initProjectCards();
    initModals();
    initContactForm();

    try {

        initWorld();

    } catch (error) {

        console.error(
            'FYNIX DIGITAL — 3D initialization error:',
            error
        );

    }

    console.log('FYNIX DIGITAL — Ready.');

}

init();




