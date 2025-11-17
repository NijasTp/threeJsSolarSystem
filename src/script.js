import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
const scene = new THREE.Scene()

const textureLoader = new THREE.TextureLoader()
const sunTexture = textureLoader.load('./assets/texture/planets/sun.jpg')
const mercuryTexture = textureLoader.load('./assets/texture/planets/mercury.jpg')
const venusTexture = textureLoader.load('./assets/texture/planets/venus.jpeg')
const earthTexture = textureLoader.load('./assets/texture/planets/earth.jpg')
const marsTexture = textureLoader.load('./assets/texture/planets/mars.jpg')
const moonTexture = textureLoader.load('./assets/texture/planets/moon.jpg')
const spaceTexture = textureLoader.load('./assets/texture/space-background.jpg')  
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32)
spaceTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = spaceTexture

const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture })
const mercuryMaterial = new THREE.MeshStandardMaterial({ map: mercuryTexture })
const venusMaterial = new THREE.MeshStandardMaterial({ map: venusTexture })
const earthMaterial = new THREE.MeshStandardMaterial({ map: earthTexture })
const marsMaterial = new THREE.MeshStandardMaterial({ map: marsTexture })
const moonMaterial = new THREE.MeshStandardMaterial({ map: moonTexture })


const sun = new THREE.Mesh(sphereGeometry, sunMaterial)
sun.scale.setScalar(5)
scene.add(sun)

const sunLight = new THREE.PointLight(0xffffff, 100, 0, 1)
sunLight.position.set(0, 0, 0)
scene.add(sunLight)

const ambientLight = new THREE.AmbientLight(0x404040, 0.5)
scene.add(ambientLight)

const planets = [
  {
    name: 'Mercury',
    radius: 0.5,
    distance: 10,
    speed: 0.01,
    material: mercuryMaterial,
    moons: []
  },
  {
    name: 'Venus',
    radius: 0.8,
    distance: 15,
    speed: 0.007,
    material: venusMaterial,
    moons: []
  },
  {
    name: 'Earth',
    radius: 1,
    distance: 20,
    speed: 0.01,
    material: earthMaterial,
    moons: [{ name: 'Moon', radius: 0.3, distance: 3, speed: 0.015 }]
  },
  {
    name: 'Mars',
    radius: 0.7,
    distance: 25,
    speed: 0.003,
    material: marsMaterial,
    moons: [
      { name: 'Phobos', radius: 0.1, distance: 2, speed: 0.02 },
      { name: 'Deimos', radius: 0.2, distance: 3, speed: 0.015 }
    ]
  }
]

function createPlanet(planet) {
  const planetMesh = new THREE.Mesh(sphereGeometry, planet.material)
  planetMesh.scale.setScalar(planet.radius)
  planetMesh.position.x = planet.distance
  return planetMesh
}

function createMoon(moon) {
  const moonMesh = new THREE.Mesh(sphereGeometry, moonMaterial)
  moonMesh.scale.setScalar(moon.radius)
  moonMesh.position.x = moon.distance
  return moonMesh
}

const planetMeshes = planets.map(planet => {
  const planetMesh = createPlanet(planet)
  scene.add(planetMesh)
  planet.moons.forEach(moon => {
    const moonMesh = createMoon(moon)
    planetMesh.add(moonMesh)
  })
  return planetMesh
})


const camera = new THREE.PerspectiveCamera(
  35,
  window.innerWidth / window.innerHeight,
  0.1,
  10000
)
camera.position.z = 100
camera.position.y = 5

const canvas = document.querySelector('canvas.threejs')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight)
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
})

const renderLoop = () => {
  planetMeshes.forEach((planet, index) => {
    planet.rotation.y += planets[index].speed 
    planet.position.x = Math.sin(planet.rotation.y) * planets[index].distance
    planet.position.z = Math.cos(planet.rotation.y) * planets[index].distance

    planet.children.forEach((moon, moonIndex) => {
      moon.rotation.y += planets[index].moons[moonIndex].speed 
      moon.position.x = Math.sin(moon.rotation.y) * planets[index].moons[moonIndex].distance
      moon.position.z = Math.cos(moon.rotation.y) * planets[index].moons[moonIndex].distance
    })
  })

  controls.update()
  renderer.render(scene, camera)
  window.requestAnimationFrame(renderLoop)
}
renderLoop()