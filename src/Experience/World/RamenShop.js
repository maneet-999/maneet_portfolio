import * as THREE from 'three'
import Experience from '../Experience.js'


export default class RamenShop
{
    constructor()
    {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.time = this.experience.time
        this.debug = this.experience.debug
        this.materials = this.experience.materials

        // Debug
        if(this.debug.active)
        {
            // this.debugFolder = this.debug.ui.addFolder('ramenShop')
        }

        // Resource
        this.resource = this.resources.items.ramenShopModel

        this.parseModel()
        this.addObjects()
        this.setMaterials()
    }

    parseModel()
    {
        this.model = this.resource.scene

        // Objects (using getObjectByName so nested/grouped objects resolve cleanly)
        this.ramenShop = this.model.getObjectByName('ramenShopJoined')
        this.machines = this.model.getObjectByName('machinesJoined')
        this.floor = this.model.getObjectByName('floor')
        this.misc = this.model.getObjectByName('miscJoined')
        this.graphics = this.model.getObjectByName('graphicsJoined')
        this.jesseZhouJoined = this.model.getObjectByName('jesseZhouJoined')

        // Moving Objects
        this.fan1 = this.model.getObjectByName('fan1')
        this.fan2 = this.model.getObjectByName('fan2')
        this.dish = this.model.getObjectByName('dish')
        this.dishStand = this.model.getObjectByName('dishStand')

        // Non-glow Lights
        this.projectsRed = this.model.getObjectByName('projectsRed')
        this.projectsWhite = this.model.getObjectByName('projectsWhite')
        this.articlesRed = this.model.getObjectByName('articlesRed')
        this.articlesWhite = this.model.getObjectByName('articlesWhite')
        this.jZhouBlack = this.model.getObjectByName('jZhouBlack')
        this.jZhouPink = this.model.getObjectByName('jZhouPink')
        this.aboutMeBlack = this.model.getObjectByName('aboutMeBlack')
        this.aboutMeBlue = this.model.getObjectByName('aboutMeBlue')
        this.creditsBlack = this.model.getObjectByName('creditsBlack')
        this.creditsOrange = this.model.getObjectByName('creditsOrange')
        this.greenSignSquare = this.model.getObjectByName('greenSignSquare')
        this.blueLights = this.model.getObjectByName('blueLights')
        this.yellowRightLight = this.model.getObjectByName('yellowRightLight')
        this.whiteButton = this.model.getObjectByName('whiteButton')
        this.redLED = this.model.getObjectByName('redLED')
        this.greenLED = this.model.getObjectByName('greenLED')

        // Glow Lights
        this.chinese = this.model.getObjectByName('chinese')
        this.neonBlue = this.model.getObjectByName('neonBlue')
        this.neonPink = this.model.getObjectByName('neonPink')
        this.neonYellow = this.model.getObjectByName('neonYellow')
        this.neonGreen = this.model.getObjectByName('neonGreen')
        this.portalLight = this.model.getObjectByName('portalLight')
        this.storageLight = this.model.getObjectByName('storageLight')
        this.poleLight = this.model.getObjectByName('poleLight')
        this.arcadeRim = this.model.getObjectByName('arcadeRim')
        this.vendingMachineLight = this.model.getObjectByName('vendingMachineLight')
        this.arcadeToken = this.model.getObjectByName('arcadeToken')
        this.lampLights = this.model.getObjectByName('lampLights')

        // Screens
        this.bigScreen = this.model.getObjectByName('bigScreen')
        this.tallScreen = this.model.getObjectByName('tallScreen')
        this.sideScreen = this.model.getObjectByName('sideScreen')
        this.arcadeScreen = this.model.getObjectByName('arcadeScreen')
        this.tvScreen = this.model.getObjectByName('tvScreen')
        this.littleTVScreen = this.model.getObjectByName('littleTVScreen')

        this.vendingMachineScreen = this.model.getObjectByName('vendingMachineScreen')

        this.smallScreen1 = this.model.getObjectByName('smallScreen1')
        this.smallScreen2 = this.model.getObjectByName('smallScreen2')
        this.smallScreen3 = this.model.getObjectByName('smallScreen3')
        this.smallScreen4 = this.model.getObjectByName('smallScreen4')
        this.smallScreen5 = this.model.getObjectByName('smallScreen5')

        this.easelFrontGraphic = this.model.getObjectByName('easelFrontGraphic')

        // Custom added objects in final1.glb (explicitly referenced for soft night shading)
        this.campCooler = this.model.getObjectByName('camp-cooler')
        this.trailBike = this.model.getObjectByName('trail-bike-on-a-post')
        this.customBricks = this.model.getObjectByName('bricks.001') || this.model.getObjectByName('bricks001')

        // Collect child meshes inside multi-primitive groups for raycasting & bloom
        this.ramenShopBakedParts = []
        this.miscBakedParts = []
        this.customGlowParts = []
        if(this.ramenShop)
        {
            this.ramenShop.traverse((child) =>
            {
                if(!child.isMesh) return
                const mname = child.material && child.material.name ? child.material.name : ''
                if(!mname) this.ramenShopBakedParts.push(child)
                else if(mname === 'neonGlowBlue') this.customGlowParts.push(child)
            })
        }
        if(this.misc)
        {
            this.misc.traverse((child) =>
            {
                if(child.isMesh && (!child.material || !child.material.name))
                {
                    this.miscBakedParts.push(child)
                }
            })
        }

    }

    addObjects()
    {
        this.hologramBaseGeometry = new THREE.CircleGeometry(.68, 32)
        this.addUtilityPoleLamp()
    }

    /**
     * Mounts a glowing streetlamp arm & globe onto the concrete utility pole above the bicycle.
     */
    addUtilityPoleLamp()
    {
        this.utilityPoleLampGroup = new THREE.Group()

        const steelMat = new THREE.MeshStandardMaterial({
            color: 0x262b38,
            roughness: 0.55,
            metalness: 0.5,
            emissive: 0x161922,
            emissiveIntensity: 0.35
        })

        // Clamp collar around conc_pole center (-5.30, 3.65, 4.20)
        const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.145, 0.145, 0.16, 16),
            steelMat
        )
        collar.position.set(-5.30, 3.65, 4.20)
        this.utilityPoleLampGroup.add(collar)

        // Curved gooseneck arm extending over the parked bicycle
        const armCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-5.30, 3.65, 4.20),
            new THREE.Vector3(-5.58, 3.92, 4.34),
            new THREE.Vector3(-5.84, 3.90, 4.44),
            new THREE.Vector3(-5.86, 3.68, 4.46)
        ])
        const arm = new THREE.Mesh(
            new THREE.TubeGeometry(armCurve, 16, 0.036, 10, false),
            steelMat
        )
        this.utilityPoleLampGroup.add(arm)

        // Matte streetlamp hood cap
        const hood = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.21, 0.18, 20),
            steelMat
        )
        hood.position.set(-5.86, 3.62, 4.46)
        this.utilityPoleLampGroup.add(hood)

        // Glowing warm golden streetlamp globe (bloom + planar reflection)
        const globeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE36E') })
        this.utilityPoleLampGlobe = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 24, 24),
            globeMat
        )
        this.utilityPoleLampGlobe.position.set(-5.86, 3.36, 4.46)
        this.utilityPoleLampGroup.add(this.utilityPoleLampGlobe)

        this.model.add(this.utilityPoleLampGroup)
    }

    setMaterials()
    {
        // Set Materials
        this.resources.on('texturesMapped', () =>
        {
            // Objects (preserve custom PBR primitives inside multi-primitive ramenShopJoined & miscJoined Groups)
            for(const part of this.ramenShopBakedParts) part.material = this.materials.ramenShopMaterial
            for(const part of this.customGlowParts) part.material = this.materials.neonBlueMaterial
            for(const part of this.miscBakedParts) part.material = this.materials.miscMaterial
            if(this.machines) this.machines.material = this.materials.machinesMaterial
            if(this.floor) this.floor.material = this.materials.floorMaterial
            if(this.graphics) this.graphics.material = this.materials.graphicsMaterial
            if(this.jesseZhouJoined) this.jesseZhouJoined.material = this.materials.whiteSignMaterial

            this.tuneCustomObjects()

            // Moving Objects
            if(this.fan1) this.fan1.material = this.materials.fanMatcapMaterial
            if(this.fan2) this.fan2.material = this.materials.fanMatcapMaterial
            if(this.dish) this.dish.material = this.materials.dishMatcapMaterial
            if(this.dishStand) this.dishStand.material = this.materials.dishMatcapMaterial

            // Non-glow Lights
            if(this.projectsRed) this.projectsRed.material = this.materials.redSignMaterial
            if(this.projectsWhite) this.projectsWhite.material = this.materials.whiteSignMaterial
            if(this.articlesWhite) this.articlesWhite.material = this.materials.whiteSignMaterial
            if(this.articlesRed) this.articlesRed.material = this.materials.redSignMaterial
            if(this.jZhouBlack) this.jZhouBlack.material = this.materials.blackSignMaterial
            if(this.jZhouPink) this.jZhouPink.material = this.materials.pinkSignMaterial
            if(this.aboutMeBlack) this.aboutMeBlack.material = this.materials.blackSignMaterial
            if(this.aboutMeBlue) this.aboutMeBlue.material = this.materials.blueSignMaterial
            if(this.creditsBlack) this.creditsBlack.material = this.materials.blackSignMaterial
            if(this.creditsOrange) this.creditsOrange.material = this.materials.orangeSignMaterial
            if(this.greenSignSquare) this.greenSignSquare.material = this.materials.greenSignMaterial
            if(this.blueLights) this.blueLights.material = this.materials.blueSignMaterial
            if(this.yellowRightLight) this.yellowRightLight.material = this.materials.orangeSignMaterial
            if(this.whiteButton) this.whiteButton.material = this.materials.whiteSignMaterial
            if(this.redLED) this.redLED.material = this.materials.redLedMaterial
            if(this.greenLED) this.greenLED.material = this.materials.greenLedMaterial

            // Glow lights
            if(this.chinese) this.chinese.material = this.materials.greenSignMaterial
            if(this.neonBlue) this.neonBlue.material = this.materials.neonBlueMaterial
            if(this.neonPink)
            {
                this.neonPink.traverse((child) =>
                {
                    if(child.isMesh) child.material = this.materials.neonPinkMaterial
                })
            }
            if(this.neonYellow)
            {
                this.neonYellow.traverse((child) =>
                {
                    if(!child.isMesh) return
                    const mname = child.material && child.material.name ? child.material.name : ''
                    if(mname === 'neon_cyan') child.material = this.materials.momoBodyNeonMaterial
                    else if(mname === 'neon_pink') child.material = this.materials.momoPleatNeonMaterial
                    else if(mname === 'neon_green') child.material = this.materials.momoSteamCenterNeonMaterial
                    else child.material = this.materials.momoSteamSideNeonMaterial
                })
            }
            if(this.neonGreen) this.neonGreen.material = this.materials.neonGreenMaterial
            if(this.portalLight) this.portalLight.material = this.materials.neonBlueMaterial
            if(this.storageLight) this.storageLight.material = this.materials.neonBlueMaterial
            if(this.poleLight) this.poleLight.material = this.materials.poleLightMaterial
            if(this.arcadeRim) this.arcadeRim.material = this.materials.neonBlueMaterial
            if(this.vendingMachineLight) this.vendingMachineLight.material = this.materials.whiteSignMaterial
            if(this.arcadeToken) this.arcadeToken.material = this.materials.redLedMaterial
            if(this.lampLights) this.lampLights.material = this.materials.whiteSignMaterial

            // Screens
            if(this.bigScreen) this.bigScreen.material = this.materials.bigScreenMaterial
            if(this.arcadeScreen) this.arcadeScreen.material = this.materials.arcadeScreenMaterial
            if(this.littleTVScreen) this.littleTVScreen.material = this.materials.littleTVScreenVideoMaterial
            if(this.tallScreen) this.tallScreen.material = this.materials.tallScreenVideoMaterial
            if(this.tvScreen) this.tvScreen.material = this.materials.tvScreenVideoMaterial
            if(this.sideScreen) this.sideScreen.material = this.materials.sideScreenMaterial

            if(this.smallScreen1) this.smallScreen1.material = this.materials.smallScreen1Material
            if(this.smallScreen2) this.smallScreen2.material = this.materials.smallScreen2Material

            if(this.smallScreen3) this.smallScreen3.material = this.materials.smallScreen3VideoMaterial
            if(this.smallScreen4) this.smallScreen4.material = this.materials.smallScreen4VideoMaterial
            if(this.smallScreen5) this.smallScreen5.material = this.materials.smallScreen5VideoMaterial

            if(this.vendingMachineScreen) this.vendingMachineScreen.material = this.materials.vendingMachineScreenMaterial

            // ShaderMaterials

            this.hologramBase = new THREE.Mesh(this.hologramBaseGeometry, this.materials.hologramBaseMaterial)
            this.hologramBase.position.x = -0.13
            this.hologramBase.position.y = 2.15
            this.hologramBase.position.z = -0.95
            this.hologramBase.rotation.x = Math.PI * -0.5
            this.scene.add(this.hologramBase)

            this.addCustomSignOverlays()
            this.stripLeftoverPaanBackPosts()
            this.fixVideoScreenUVs()

            if(this.debug.active)
            {
                this.debugFolder = this.debug.ui.addFolder('hologramBasePosition')
                this.debugFolder.add(this.hologramBase.position, 'x').min(-10).max(10).step(0.001).name('x')
                this.debugFolder.add(this.hologramBase.position, 'y').min(-10).max(10).step(0.001).name('y')
                this.debugFolder.add(this.hologramBase.position, 'z').min(-10).max(10).step(0.001).name('z')

            }
        })
        this.model.position.y = - 3
        this.scene.add(this.model)
    }

    tuneCustomObjects()
    {
        const matOverrides = {
            chair_red: { color: 0xc92028, roughness: 0.82, metalness: 0.0, emissive: 0x36070a, emissiveIntensity: 0.6 },
            'aluminium.001': { roughness: 0.68, metalness: 0.18, emissive: 0x262b36, emissiveIntensity: 0.55 },
            'aluminium_dull.001': { roughness: 0.72, metalness: 0.14, emissive: 0x20242c, emissiveIntensity: 0.5 },
            aluminium: { roughness: 0.68, metalness: 0.18, emissive: 0x262b36, emissiveIntensity: 0.5 },
            aluminium_dull: { roughness: 0.72, metalness: 0.14, emissive: 0x20242c, emissiveIntensity: 0.45 },
            wood_tapri: { roughness: 0.88, metalness: 0.0, emissive: 0x2b180a, emissiveIntensity: 0.65 },
            'wood_dark.001': { roughness: 0.90, metalness: 0.0, emissive: 0x1e1108, emissiveIntensity: 0.55 },
            tin_rust: { roughness: 0.86, metalness: 0.08, emissive: 0x241a15, emissiveIntensity: 0.45 },
            tapri_sign: { roughness: 0.82, metalness: 0.0, emissive: 0x241c12, emissiveIntensity: 0.45 },
            'brick.001': { roughness: 0.92, metalness: 0.0, emissive: 0x161a32, emissiveIntensity: 0.3 },
            'brick.002': { roughness: 0.92, metalness: 0.0, emissive: 0x161a32, emissiveIntensity: 0.3 },
            qr_card: { roughness: 0.82, metalness: 0.0, emissive: 0x181818, emissiveIntensity: 0.35 },
            soundbox_led: { roughness: 0.4, metalness: 0.0, emissive: 0x1eff51, emissiveIntensity: 1.0 }
        }

        const styled = new Set()
        const applyStyle = (mat, cfg) =>
        {
            if(!mat || !mat.isMeshStandardMaterial) return
            if(cfg.color !== undefined) mat.color.setHex(cfg.color)
            if(cfg.roughness !== undefined) mat.roughness = cfg.roughness
            if(cfg.metalness !== undefined) mat.metalness = cfg.metalness
            if(cfg.emissive !== undefined) mat.emissive.setHex(cfg.emissive)
            if(cfg.emissiveIntensity !== undefined) mat.emissiveIntensity = cfg.emissiveIntensity
            mat.envMapIntensity = 0.0
            mat.needsUpdate = true
        }

        this.model.traverse((child) =>
        {
            if(!child.isMesh || !child.material || styled.has(child.material)) return
            const mat = child.material
            const mname = mat.name || ''
            styled.add(mat)

            if(matOverrides[mname])
            {
                applyStyle(mat, matOverrides[mname])
            }
            else if(mname.startsWith('paper_p_') || mname.startsWith('sachet_') || mname.startsWith('pack_') || mname.startsWith('paan_tub') || mname === 'soundbox_body' || mname === 'soundbox_face')
            {
                applyStyle(mat, { roughness: 0.84, metalness: 0.0, emissive: 0x161620, emissiveIntensity: 0.3 })
            }
        })

        // Named standalone custom objects (camp-cooler, trail-bike-on-a-post, bricks.001)
        if(this.campCooler)
        {
            this.campCooler.traverse((child) =>
            {
                if(child.isMesh && child.material) applyStyle(child.material, { roughness: 0.82, metalness: 0.04, emissive: 0x182438, emissiveIntensity: 0.55 })
            })
        }
        if(this.trailBike)
        {
            this.trailBike.traverse((child) =>
            {
                if(child.isMesh && child.material) applyStyle(child.material, { roughness: 0.42, metalness: 0.35, emissive: 0x181e28, emissiveIntensity: 0.22 })
            })
        }
        if(this.customBricks)
        {
            this.customBricks.traverse((child) =>
            {
                if(child.isMesh && child.material) applyStyle(child.material, matOverrides['brick.002'])
            })
        }
    }

    setEaselMaterial()
    {
        this.materials = this.experience.materials
        this.easelFrontGraphic.material = this.materials.easelMaterial
    }

    /**
     * Covers broken UV-mapped sign quads (vending machine header, pan store banner, wall charger)
     * with dedicated upright 3D sign blocks positioned cleanly after stripping original UV-atlas faces.
     */
    addCustomSignOverlays()
    {
        const fixTexture = (tex) =>
        {
            if(!tex) return null
            tex.flipY = true
            tex.encoding = THREE.sRGBEncoding
            tex.needsUpdate = true
            return tex
        }

        const makeMat = (tex, emissiveIntensity = 0.25) => new THREE.MeshStandardMaterial({
            map: fixTexture(tex),
            emissiveMap: tex,
            emissive: 0xffffff,
            emissiveIntensity,
            roughness: 0.55,
            metalness: 0.0
        })

        // 1. Vending Machine rounded-top vertical header (1.573 x 0.381)
        const vendingTopTex = this.resources.items.vendingHeaderTopTexture
        if(vendingTopTex)
        {
            const w = 1.573, h = 0.381, r = 0.145
            const shape = new THREE.Shape()
            shape.moveTo(-w * 0.5, -h * 0.5)
            shape.lineTo(w * 0.5, -h * 0.5)
            shape.lineTo(w * 0.5, h * 0.5 - r)
            shape.absarc(w * 0.5 - r, h * 0.5 - r, r, 0, Math.PI * 0.5, false)
            shape.lineTo(-w * 0.5 + r, h * 0.5)
            shape.absarc(-w * 0.5 + r, h * 0.5 - r, r, Math.PI * 0.5, Math.PI, false)
            shape.closePath()

            const frontGeo = new THREE.ShapeGeometry(shape, 16)
            const posAttr = frontGeo.attributes.position
            const uvs = []
            for(let i = 0; i < posAttr.count; i++)
            {
                uvs.push((posAttr.getX(i) + w * 0.5) / w, (posAttr.getY(i) + h * 0.5) / h)
            }
            frontGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))

            const trimMat = new THREE.MeshStandardMaterial({
                color: 0x09c1cf,
                emissive: 0x064f57,
                emissiveIntensity: 0.35,
                roughness: 0.55,
                metalness: 0.0
            })
            const backGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.038, bevelEnabled: false, curveSegments: 16 })
            const backMesh = new THREE.Mesh(backGeo, trimMat)
            backMesh.position.set(1.1435, 3.3095, 2.218)
            this.model.add(backMesh)

            const frontMesh = new THREE.Mesh(frontGeo, makeMat(vendingTopTex, 0.32))
            frontMesh.position.set(1.1435, 3.3095, 2.257)
            this.model.add(frontMesh)
        }

        // 2. Vending Machine slanted visor (1.573 x 0.715 x 0.028 box so side bevels stay clean blue)
        const vendingVisorTex = this.resources.items.vendingHeaderVisorTexture
        if(vendingVisorTex)
        {
            const visorSideMat = new THREE.MeshStandardMaterial({
                color: 0x0941cf,
                emissive: 0x051f6e,
                emissiveIntensity: 0.38,
                roughness: 0.55,
                metalness: 0.0
            })
            const visorFaceMat = makeMat(vendingVisorTex, 0.38)
            const vendingVisorMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.573, 0.715, 0.028),
                [visorSideMat, visorSideMat, visorSideMat, visorSideMat, visorFaceMat, visorSideMat]
            )
            vendingVisorMesh.position.set(1.1435, 2.9405, 2.5655)
            vendingVisorMesh.rotation.x = -Math.atan2(0.619, 0.357)
            this.model.add(vendingVisorMesh)
        }

        // 3. Pan Store Hindi sign above tapri stall (1.04 x 0.24)
        const panSignTex = this.resources.items.panStoreSignTexture
        if(panSignTex)
        {
            const panSignMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(1.04, 0.24),
                makeMat(panSignTex, 0.42)
            )
            panSignMesh.position.set(-0.55, 2.26, 3.040)
            panSignMesh.rotation.x = -Math.atan2(0.020, 0.196)
            this.model.add(panSignMesh)
        }

        // 4. Right wall Tesla Powerwall box (1.136 x 1.602 x 0.036 box with clean teal edges)
        const powerwallTex = this.resources.items.wallPowerwallTexture
        if(powerwallTex)
        {
            const pwSideMat = new THREE.MeshStandardMaterial({
                color: 0x2e758c,
                roughness: 0.72,
                metalness: 0.08,
                emissive: 0x0b1f29,
                emissiveIntensity: 0.35
            })
            const pwFrontMat = new THREE.MeshStandardMaterial({
                map: fixTexture(powerwallTex),
                roughness: 0.72,
                metalness: 0.08,
                emissive: 0x0b1f29,
                emissiveIntensity: 0.35
            })
            const powerwallMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.136, 1.602, 0.036),
                [pwSideMat, pwSideMat, pwSideMat, pwSideMat, pwFrontMat, pwSideMat]
            )
            powerwallMesh.position.set(2.241, 0.847, 0.306)
            powerwallMesh.rotation.y = Math.PI * 0.5
            powerwallMesh.rotation.order = 'YXZ'
            powerwallMesh.rotation.x = 0.0375
            this.model.add(powerwallMesh)
        }
    }

    /**
     * Strips triangles from merged baked meshes that cause visual bleed:
     * - Leftover arcade-frame posts in ramenShopJoined behind the Paan Store
     * - Old bookshelf-UV Powerwall quad in ramenShopJoined on the right brick wall
     * - Old UV-atlas front/visor faces on the Vending Machine header in miscJoined
     */
    stripLeftoverPaanBackPosts()
    {
        const filterParts = (parts, shouldRemove) =>
        {
            if(!parts || !parts.length) return
            this.model.updateMatrixWorld(true)

            for(const part of parts)
            {
                const geom = part.geometry
                const posAttr = geom && geom.attributes && geom.attributes.position
                const indexAttr = geom && geom.index
                if(!posAttr || !indexAttr) continue

                const offset = new THREE.Vector3()
                part.getWorldPosition(offset)
                const ox = offset.x
                const oy = offset.y + 3.0 // restore GLTF Y before this.model.position.y = -3
                const oz = offset.z

                const idx = indexAttr.array
                const kept = []
                let removed = 0

                for(let i = 0; i < idx.length; i += 3)
                {
                    const a = idx[i], b = idx[i + 1], c = idx[i + 2]
                    const ax = posAttr.getX(a) + ox, ay = posAttr.getY(a) + oy, az = posAttr.getZ(a) + oz
                    const bx = posAttr.getX(b) + ox, by = posAttr.getY(b) + oy, bz = posAttr.getZ(b) + oz
                    const cx = posAttr.getX(c) + ox, cy = posAttr.getY(c) + oy, cz = posAttr.getZ(c) + oz

                    const minX = Math.min(ax, bx, cx), maxX = Math.max(ax, bx, cx)
                    const minY = Math.min(ay, by, cy), maxY = Math.max(ay, by, cy)
                    const minZ = Math.min(az, bz, cz), maxZ = Math.max(az, bz, cz)

                    if(shouldRemove(minX, maxX, minY, maxY, minZ, maxZ))
                    {
                        removed++
                        continue
                    }
                    kept.push(a, b, c)
                }

                if(removed > 0)
                {
                    geom.setIndex(kept)
                }
            }
        }

        filterParts(this.ramenShopBakedParts, (minX, maxX, minY, maxY, minZ, maxZ) =>
        {
            const midX = (minX + maxX) * 0.5
            const isArcadePost = (maxX - minX) < 0.15
                && ((midX >= -1.21 && midX <= -1.10) || (midX >= -0.04 && midX <= 0.07))
                && minZ >= 1.34 && maxZ <= 1.50 && minY >= 0.05 && maxY <= 2.95
            const isOldPowerwall = minX >= 2.20 && maxX <= 2.29
                && minY >= 0.04 && maxY <= 1.66 && minZ >= -0.28 && maxZ <= 0.89
            return isArcadePost || isOldPowerwall
        })

        filterParts(this.miscBakedParts, (minX, maxX, minY, maxY, minZ) =>
        {
            return minX >= 0.35 && maxX <= 1.94
                && minY >= 2.75 && maxY <= 3.51 && minZ >= 2.255
        })
    }

    /**
     * Remaps tvScreen and littleTVScreen UVs to full upright [0..1] coordinates
     * so standard landscape videos display upright without 90-degree rotation or 46% cropping.
     */
    fixVideoScreenUVs()
    {
        for(const screen of [this.tvScreen, this.littleTVScreen])
        {
            const geom = screen && screen.geometry
            const posAttr = geom && geom.attributes && geom.attributes.position
            const uvAttr = geom && geom.attributes && geom.attributes.uv
            if(!posAttr || !uvAttr) continue

            for(let i = 0; i < posAttr.count; i++)
            {
                const px = posAttr.getX(i)
                const pz = posAttr.getZ(i)
                const u = pz > 0 ? 1.0 : 0.0
                const v = px > 0 ? 0.0 : 1.0
                uvAttr.setXY(i, u, v)
            }
            uvAttr.needsUpdate = true
        }
    }
}