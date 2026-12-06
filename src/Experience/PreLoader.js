import * as THREE from 'three'
import Experience from './Experience.js'
import EventEmitter from './Utils/EventEmitter.js'
import DumplingLoader from './Utils/DumplingLoader.js'

export default class PreLoader extends EventEmitter
{
    constructor()
    {
        super()

        this.experience = new Experience()
        this.scene = this.experience.scene
        this.sounds = this.experience.sounds
        this.resources = this.experience.resources
        this.sizes = this.experience.sizes
        this.overlay = document.querySelector('.overlay')
        this.cooking = document.querySelector('#cooking')
        this.startButton = document.querySelector('.start')
        this.dumplingLoader = new DumplingLoader()

        // Progress
        this.resources.on('itemLoaded', () =>
        {
            this.progressRatio = (this.resources.loaded + 1)/ this.resources.toLoad
            this.dumplingLoader.setProgress(this.progressRatio)
        })

        //Loaded
        this.resources.on('ready', () =>
        {
            this.dumplingLoader.setProgress(1)

            // Briefly hold at 100%, then crossfade cleanly into the START button
            window.setTimeout(() =>
            {
                this.cooking.classList.add('fade')
            }, 500)

            window.setTimeout(() =>
            {
                this.readyScreen()
            }, 1050)
        })
    }
    
    readyScreen()
    {
        // Trigger smooth GPU opacity + scale transition on next frame
        window.requestAnimationFrame(() =>
        {
            this.startButton.classList.add('fadeIn')
        })

        window.setTimeout(() =>
        {
            this.dumplingLoader.destroy()
            this.cooking.remove()
        }, 300)

        // Warm up WebGL shaders after both fade-out and START fade-in complete
        window.setTimeout(() =>
        {
            if(!this.experience.sceneActive) this.experience.warmupFrames = 1
        }, 800)

        this.startButton.addEventListener("click", async () => {

            // Wake full 3D post-processing right as the black overlay fades out
            this.experience.sceneActive = true

            // Remove overlay and button
            this.overlay.classList.add('fade')
            this.startButton.classList.add('fadeOut')

            window.setTimeout(() =>
            {
                this.startButton.remove()
                this.overlay.remove()
            }, 1200)

            // Trigger start events
            this.controller = this.experience.controller
            this.performance = this.experience.performance

            // Move Camera
            this.controller.camControls.toDefault()

            // Play Sounds
            this.sounds.playClick()
            this.sounds.playWhoosh()
            this.sounds.playCooking()

            // Required for instagram brower compatibility
            this.sizes.resize()
            
            // Wait before performance Check
            await this.sleep(500)
            this.performance.performanceCheck()  

            // Emit Event
            this.trigger('start')

            // Play Sounds
            await this.sleep(500)
            this.sounds.playDing()

        },{ once: true });
    }

    sleep(ms) 
    {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}