import * as THREE from 'three'
import Experience from '../Experience.js'

export default class Environment
{
    constructor()
    {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.debug = this.experience.debug
        
        this.setLights()

        // Debug
        if(this.debug.active)
        {
            this.debugFolder = this.debug.ui.addFolder('environment')
        }

    }

    setLights()
    {
        // Soft night atmosphere matching the baked scene (no harsh studio lights or white speculars)
        this.hemiLight = new THREE.HemisphereLight(0x3a488c, 0x16122c, 0.85)
        this.scene.add(this.hemiLight)

        this.counterWarm = new THREE.PointLight(0xe5b868, 1.35, 6.2, 1.7)
        this.counterWarm.position.set(-2.5, -1.55, -0.8)
        this.scene.add(this.counterWarm)

        this.tapriWarm = new THREE.PointLight(0xffad52, 1.3, 5.0, 1.7)
        this.tapriWarm.position.set(-0.35, -1.25, 2.55)
        this.scene.add(this.tapriWarm)

        this.lampMagenta = new THREE.PointLight(0xff4fd8, 0.9, 6.5, 1.7)
        this.lampMagenta.position.set(-3.6, 1.2, -3.8)
        this.scene.add(this.lampMagenta)

        this.poleLampLight = new THREE.PointLight(0xffd670, 2.2, 7.0, 1.4)
        this.poleLampLight.position.set(-5.86, 0.05, 4.46)
        this.scene.add(this.poleLampLight)

        this.bikeCyanBounce = new THREE.PointLight(0x2ee0ff, 0.95, 4.8, 1.5)
        this.bikeCyanBounce.position.set(-4.15, -1.85, 4.85)
        this.scene.add(this.bikeCyanBounce)

        this.backCyan = new THREE.PointLight(0x12cfff, 0.75, 7.5, 1.7)
        this.backCyan.position.set(2.4, 0.5, -1.0)
        this.scene.add(this.backCyan)
    }
}