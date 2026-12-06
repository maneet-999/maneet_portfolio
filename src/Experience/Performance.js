import * as THREE from 'three'
import Experience from './Experience.js'
import Stats from 'stats.js'

export default class Performance
{
    constructor()
    {
        this.experience = new Experience()
        this.resources = this.experience.resources
        this.debug = this.experience.debug

        // Debug
        if(this.debug.active)
        {
            this.stats = new Stats()
            this.stats.showPanel(0) // 0: fps, 1: ms, 2: mb, 3+: custom
            document.body.appendChild(this.stats.dom)
        }
        
        // Setup 
        this.filterStrength = 5
        this.frameTime = 0
        this.lastLoop = new Date
        this.intervalSet = null
        this.lowFpsStreak = 0


        this.windowOpen = true
        this.setWindowVisibility()

    }

    setWindowVisibility()
    {
        document.addEventListener('visibilitychange', () =>
        {
            if(document.hidden)
            {
                this.windowOpen = false
            }
            else
            {
                this.windowOpen = true
            }
        })
    }

    performanceCheck()
    {
        // Perform checks every 10 seconds
        if(this.intervalSet === null)
        {
            setInterval(() => {
                this.performanceCheck()
            }, 10000);
            this.intervalSet = true
            // Skip immediate post-START frame spike before bloom/videos finish settling
            return
        }

        // Check Performance
        this.frameRate = 1000/this.frameTime
        console.log(this.frameRate)

        if(this.windowOpen !== true) return

        if (this.frameRate <= 14) 
        {
            this.lowFpsStreak++
            if(this.lowFpsStreak >= 3)
            {
                this.disablebloom()
                this.pauseVideos()
                this.removeReflections()
            }
        } else if (this.frameRate <= 24)
        {
            this.lowFpsStreak = 0
            this.pauseVideos()
            this.removeReflections()
        } else if (this.frameRate <= 34)
        {
            this.lowFpsStreak = 0
            this.removeReflections()
        } else
        {
            this.lowFpsStreak = 0
        }
        
    }

    disablebloom()
    {
        // disable bloom
        this.experience.postProcessing.renderBloom = function dontRenderBloom (){}
        this.experience.postProcessing.bloomComposer.reset()

        // change materials
        this.materials = this.experience.materials

        const shop = this.experience.world.ramenShop
        if(shop.neonPink) shop.neonPink.traverse(c => { if(c.isMesh) c.material = this.materials.lightMatcapMaterial })
        if(shop.neonBlue) shop.neonBlue.material = this.materials.neonBlueMatcapMaterial
        if(shop.neonGreen) shop.neonGreen.material = this.materials.neonGreenMatcapMaterial
        if(shop.arcadeRim) shop.arcadeRim.material = new THREE.MeshBasicMaterial({color: new THREE.Color('#55FFFF')})
        if(shop.poleLight) shop.poleLight.material = this.materials.lightMatcapMaterial
        
    }

    pauseVideos()
    {

        this.resources.video['littleTVScreenVideoTexture'].currentTime = 4.63
        this.resources.video['littleTVScreenVideoTexture'].pause()

        this.resources.video['tallScreenVideoTexture'].currentTime = 3.8
        this.resources.video['tallScreenVideoTexture'].pause()

        this.resources.video['tvScreenVideoTexture'].currentTime = 26
        this.resources.video['tvScreenVideoTexture'].pause()

        this.resources.video['smallScreen3VideoTexture'].currentTime = 16.5
        this.resources.video['smallScreen3VideoTexture'].pause()

        this.resources.video['smallScreen4VideoTexture'].currentTime = 6
        this.resources.video['smallScreen4VideoTexture'].pause()

        this.resources.video['smallScreen5VideoTexture'].currentTime = 7
        this.resources.video['smallScreen5VideoTexture'].pause()
    }

    removeReflections()
    {
        console.log(this.experience.world.reflections.groundMirror)
        this.experience.scene.remove(this.experience.world.reflections.groundMirror)
        this.experience.world.reflections.groundMirror.material.dispose()
    }


    update()
    {

        this.thisFrameTime = (this.thisLoop=new Date) - this.lastLoop;
        this.frameTime+= (this.thisFrameTime - this.frameTime) / this.filterStrength;
        this.lastLoop = this.thisLoop;

        if(this.debug.active)
        {
            this.stats.begin()
            this.stats.end()
        }

    }
}