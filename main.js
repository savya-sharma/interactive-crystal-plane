import * as THREE from 'three';
import vertex from './src/shaders/vertex.glsl'
import fragment from './src/shaders/fragment.glsl'
import Lenis from 'lenis';
import gsap from 'gsap';

const lenis = new Lenis({
    autoRaf: true,
});

// Listen for the scroll event and log the event data
lenis.on('scroll', (e) => {
    console.log(e);
});


const scene = new THREE.Scene();
const distance = 600;
const fov = 2 * Math.atan((window.innerHeight / 2) / distance) * (180 / Math.PI)
const camera = new THREE.PerspectiveCamera(
    fov,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = distance;

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector("canvas"), alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio, 2);

// console.log(images)
const images = document.querySelectorAll('img');
const planes = [];

images.forEach(image => {
    // console.log(image.src)
    const imgBounds = image.getBoundingClientRect();
    const texture = new THREE.TextureLoader().load(image.src);
    const material = new THREE.ShaderMaterial({
        uniforms: {
            uTexture: { value: texture },
            uMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uHover: { value: 0 }
        },
        vertexShader: vertex,
        fragmentShader: fragment,
    });
    const geometry = new THREE.PlaneGeometry(imgBounds.width, imgBounds.height);
    const plane = new THREE.Mesh(geometry, material);
    plane.position.set(imgBounds.left - window.innerWidth / 2 + imgBounds.width / 2, -imgBounds.top + window.innerHeight / 2, imgBounds.height / 2, 0)
    planes.push(plane)
    scene.add(plane);
})



// updatePlanePosition
function updatePlanePostion() {
    planes.forEach((plane, index) => {
        const image = images[index];
        const imgBounds = image.getBoundingClientRect();
        plane.position.set(imgBounds.left - window.innerWidth / 2 + imgBounds.width / 2, -imgBounds.top + window.innerHeight / 2, imgBounds.height / 2, 0)
    })
}






function animate() {
    requestAnimationFrame(animate);
    updatePlanePostion();
    renderer.render(scene, camera);
}

animate();

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updatePlanePostion();
}

window.addEventListener('resize', onWindowResize);
// lenis.on('scroll', updatePlanePostion);




// it updates every plane as one animate ---- so we need to raycaster
// window.addEventListener('mousemove', (e) => {
//     const mouse = new THREE.Vector2(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
//     planes.forEach(plane => {
//         plane.material.uniforms.uMouse.value = mouse;
//     })
// })



// rawcaster
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();   //mouse vector2 value which is blank


window.addEventListener('mousemove', (event) => {
    // this kind of methods call normalized
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);  // intersect where the mouse moves

    const intersects = raycaster.intersectObjects(planes); //click which one plane are intersecting

    // this will make the value 0 of rest intersected
    planes.forEach(plane => {
        gsap.to(plane.material.uniforms.uHover, {
            value: 0,
            duration: 0.45,
            ease: 'power2.out'
        })
    })

    // only will make the value 1 of intersected 
    if (intersects.length > 0) {
        const intersectedPlane = intersects[0];
        const uv = intersectedPlane.uv;
        // Animate uMouse and uHover using gsap
        gsap.to(intersectedPlane.object.material.uniforms.uMouse.value, {
            x: uv.x,
            y: uv.y,
            duration: 0.45,
            ease: 'power2.out'
        });
        gsap.to(intersectedPlane.object.material.uniforms.uHover, {
            value: 1,
            duration: 0.45,
            ease: 'power2.out'
        });
    }

});

