const LOGICAL_W = 400
const LOGICAL_H = 415
const DURATION = 2200
const PROGRESS_MAX_W = 208

const clamp01 = (v) => Math.max(0, Math.min(1, v))

function easeInOutCubic(t)
{
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t)
{
    return 1 - Math.pow(1 - t, 3)
}

const SLAT_LINES = [
    [100, 250, 170, 213],
    [118, 264, 204, 214],
    [142, 274, 236, 216],
    [170, 278, 266, 220],
    [202, 278, 292, 226],
    [236, 276, 302, 238]
]

const WEAVE_VERTICALS = [
    [122, 270, 122, 293],
    [168, 282, 168, 305],
    [216, 286, 216, 309],
    [264, 278, 264, 301],
    [108, 286, 108, 307],
    [150, 303, 150, 324],
    [194, 310, 194, 331],
    [242, 307, 242, 328],
    [286, 292, 286, 313],
    [130, 316, 130, 336],
    [176, 328, 176, 348],
    [224, 330, 224, 350],
    [272, 320, 272, 340]
]

// Minimal set of 6 clean, gentle rising steam puffs
const STEAM_PUFFS = [
    { phase: 0.00, x0: 170, y0: 204, r: 10, rise: 112, driftX: -12, swayAmp: 5, baseOp: 0.45 },
    { phase: 0.17, x0: 196, y0: 200, r: 13, rise: 128, driftX: 4,   swayAmp: 6, baseOp: 0.55 },
    { phase: 0.34, x0: 224, y0: 204, r: 10, rise: 116, driftX: 12,  swayAmp: 5, baseOp: 0.45 },
    { phase: 0.50, x0: 182, y0: 202, r: 11, rise: 122, driftX: -8,  swayAmp: 6, baseOp: 0.50 },
    { phase: 0.67, x0: 210, y0: 198, r: 12, rise: 132, driftX: 8,   swayAmp: 5, baseOp: 0.52 },
    { phase: 0.84, x0: 158, y0: 208, r: 8,  rise: 102, driftX: -14, swayAmp: 4, baseOp: 0.38 }
]

/**
 * Lightweight Canvas2D momo steamer preloader for smooth 60fps loading feedback.
 */
export default class DumplingLoader
{
    constructor()
    {
        this.canvas = document.getElementById('dumpling-loader-canvas')
        this.ctx = this.canvas ? this.canvas.getContext('2d', { alpha: false }) : null
        this.statusPctEl = document.getElementById('loader-status-pct')
        this.ellipsisDots = [
            document.getElementById('ellipsis-1'),
            document.getElementById('ellipsis-2'),
            document.getElementById('ellipsis-3')
        ]

        this.dpr = Math.min(window.devicePixelRatio || 1, 2)
        if(this.canvas)
        {
            this.canvas.width = Math.round(LOGICAL_W * this.dpr)
            this.canvas.height = Math.round(LOGICAL_H * this.dpr)
        }

        this.steamerFrontWall = new Path2D('M 94 240 A 106 37 0 0 0 306 240 L 306 316 A 106 37 0 0 1 94 316 Z')
        this.steamerFrontArcs = [
            { width: 2.6, path: new Path2D('M 106 240 A 94 30 0 0 0 294 240') },
            { width: 2.2, path: new Path2D('M 94 250 A 106 37 0 0 0 306 250') },
            { width: 2.6, path: new Path2D('M 94 273 A 106 37 0 0 0 306 273') },
            { width: 2.6, path: new Path2D('M 94 295 A 106 37 0 0 0 306 295') }
        ]

        const sharedBody = new Path2D('M -28 2 C -30 -13, -16 -22, -7 -27 C -5 -32, -2 -32, 0 -30 C 2 -32, 5 -32, 7 -27 C 16 -22, 30 -13, 28 2 C 26 14, 13 18, 0 18 C -13 18, -26 14, -28 2 Z')
        const sharedCreases = new Path2D('M -5 -26 C -12 -18, -17 -10, -16 -1 M -2 -26 C -5 -17, -6 -8, -5 1 M 2 -26 C 5 -17, 6 -8, 5 1 M 5 -26 C 12 -18, 17 -10, 16 -1')

        this.dumplings = [
            { baseX: 200, baseY: 222, baseScale: 0.92, start: 0.18, end: 0.68, peakY: -72, tilt: 6,   body: sharedBody, creases: sharedCreases },
            { baseX: 150, baseY: 232, baseScale: 0.96, start: 0.22, end: 0.72, peakY: -62, tilt: -10, body: sharedBody, creases: sharedCreases },
            { baseX: 250, baseY: 232, baseScale: 0.96, start: 0.26, end: 0.76, peakY: -60, tilt: 10,  body: sharedBody, creases: sharedCreases },
            { baseX: 200, baseY: 241, baseScale: 1.00, start: 0.30, end: 0.80, peakY: -54, tilt: -5,  body: sharedBody, creases: sharedCreases }
        ]

        this.progress = 0
        this.displayedProgress = 0
        this.lastPct = -1
        this.lastDotStep = -1
        this.elapsedMs = 0
        this.lastTimestamp = null
        this.rafId = null

        this.tick = this.tick.bind(this)
        this.rafId = window.requestAnimationFrame(this.tick)
    }

    setProgress(value)
    {
        this.progress = clamp01(Number(value) || 0)
    }

    drawSteam(ctx, t)
    {
        ctx.fillStyle = '#FFFFFF'
        for(let i = 0; i < STEAM_PUFFS.length; i++)
        {
            const b = STEAM_PUFFS[i]
            const p = (t + b.phase) % 1
            const riseEase = p * (0.75 + 0.25 * p)
            const cy = b.y0 - b.rise * riseEase
            const cx = b.x0 + b.driftX * riseEase + Math.sin(p * Math.PI * 2) * b.swayAmp
            const r = b.r * (0.65 + 0.55 * easeOutCubic(p))

            let op = b.baseOp
            if(p < 0.18) op *= p / 0.18
            else op *= Math.pow(1 - (p - 0.18) / 0.82, 1.6)

            if(op > 0.01)
            {
                ctx.globalAlpha = op
                ctx.beginPath()
                ctx.arc(cx, cy, r, 0, Math.PI * 2)
                ctx.fill()
            }
        }
        ctx.globalAlpha = 1
    }

    renderFrame(t)
    {
        const ctx = this.ctx
        if(!ctx) return

        this.displayedProgress += (this.progress - this.displayedProgress) * 0.24
        if(this.progress >= 1 && this.displayedProgress > 0.992)
        {
            this.displayedProgress = 1
        }

        // Gentle steamer bounce
        let sY = 0
        let sScaleX = 1
        let sScaleY = 1

        if(t < 0.18)
        {
            const p = easeInOutCubic(t / 0.18)
            sY = 6 * p
            sScaleX = 1 + 0.05 * p
            sScaleY = 1 - 0.06 * p
        }
        else if(t < 0.34)
        {
            const p = (t - 0.18) / 0.16
            const up = Math.sin(p * Math.PI)
            sY = 6 * (1 - easeOutCubic(p)) - 7 * up
            sScaleX = 1 + 0.05 * (1 - p) - 0.04 * up
            sScaleY = 1 - 0.06 * (1 - p) + 0.05 * up
        }
        else if(t >= 0.72 && t < 0.96)
        {
            const p = (t - 0.72) / 0.24
            const dip = Math.sin(p * Math.PI)
            sY = dip * 4
            sScaleX = 1 + dip * 0.025
            sScaleY = 1 - dip * 0.03
        }

        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
        ctx.fillStyle = '#000000'
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        // 1. Steamer Back Layer
        ctx.save()
        ctx.translate(200, 323 + sY)
        ctx.scale(sScaleX, sScaleY)
        ctx.translate(-200, -323)

        ctx.fillStyle = '#000000'
        ctx.strokeStyle = '#FFFFFF'

        ctx.lineWidth = 3.2
        ctx.beginPath()
        ctx.ellipse(200, 240, 106, 37, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        ctx.lineWidth = 2.6
        ctx.beginPath()
        ctx.ellipse(200, 240, 94, 30, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        ctx.save()
        ctx.beginPath()
        ctx.ellipse(200, 244, 90, 27, 0, 0, Math.PI * 2)
        ctx.clip()
        ctx.beginPath()
        for(let i = 0; i < SLAT_LINES.length; i++)
        {
            const l = SLAT_LINES[i]
            ctx.moveTo(l[0], l[1])
            ctx.lineTo(l[2], l[3])
        }
        ctx.stroke()
        ctx.restore()
        ctx.restore()

        // 2. Light Steam Puffs Behind Dumplings
        this.drawSteam(ctx, t)

        // 3. Four Pleated Momos
        for(let i = 0; i < this.dumplings.length; i++)
        {
            const d = this.dumplings[i]
            let dy = sY * 0.85
            let rot = 0
            let sx = d.baseScale
            let sy = d.baseScale

            if(t >= d.start && t <= d.end)
            {
                const p = (t - d.start) / (d.end - d.start)
                const arc = 4 * p * (1 - p)
                const velocity = 4 * (1 - 2 * p)

                dy = d.peakY * arc
                rot = d.tilt * Math.sin(p * Math.PI)

                const stretch = Math.min(0.1, Math.abs(velocity) * 0.025)
                sx = d.baseScale * (1 - stretch * 0.6)
                sy = d.baseScale * (1 + stretch)
            }
            else if(t < 0.18)
            {
                const p = easeInOutCubic(t / 0.18)
                sx = d.baseScale * (1 + 0.03 * p)
                sy = d.baseScale * (1 - 0.04 * p)
            }

            ctx.save()
            ctx.translate(d.baseX, d.baseY + dy)
            ctx.rotate((rot * Math.PI) / 180)
            ctx.scale(sx, sy)
            ctx.fillStyle = '#000000'
            ctx.strokeStyle = '#FFFFFF'
            ctx.lineWidth = 3.2
            ctx.fill(d.body)
            ctx.stroke(d.body)
            ctx.lineWidth = 2.2
            ctx.stroke(d.creases)
            ctx.restore()
        }

        // 4. Steamer Front Layer
        ctx.save()
        ctx.translate(200, 323 + sY)
        ctx.scale(sScaleX, sScaleY)
        ctx.translate(-200, -323)

        ctx.fillStyle = '#000000'
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 3.2
        ctx.fill(this.steamerFrontWall)
        ctx.stroke(this.steamerFrontWall)

        for(let i = 0; i < this.steamerFrontArcs.length; i++)
        {
            const a = this.steamerFrontArcs[i]
            ctx.lineWidth = a.width
            ctx.stroke(a.path)
        }

        ctx.lineWidth = 2.4
        ctx.beginPath()
        for(let i = 0; i < WEAVE_VERTICALS.length; i++)
        {
            const v = WEAVE_VERTICALS[i]
            ctx.moveTo(v[0], v[1])
            ctx.lineTo(v[2], v[3])
        }
        ctx.stroke()

        // Front-left X-Lacing detail
        ctx.save()
        ctx.translate(136, 302)
        ctx.fillStyle = '#000000'
        ctx.fillRect(-10, -15, 20, 30)
        ctx.lineWidth = 2.8
        ctx.beginPath()
        ctx.moveTo(-7, -11); ctx.lineTo(7, 1)
        ctx.moveTo(7, -11); ctx.lineTo(-7, 1)
        ctx.moveTo(-7, 0); ctx.lineTo(7, 12)
        ctx.moveTo(7, 0); ctx.lineTo(-7, 12)
        ctx.stroke()
        ctx.restore()
        ctx.restore()

        // 5. Boxy Rectangular Progress Bar
        ctx.fillStyle = '#000000'
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 3
        ctx.fillRect(92, 386, 216, 22)
        ctx.strokeRect(92, 386, 216, 22)

        const fillW = this.displayedProgress * PROGRESS_MAX_W
        if(fillW > 0.5)
        {
            ctx.fillStyle = '#FFFFFF'
            ctx.fillRect(96, 390, fillW, 14)
        }

        const pct = Math.round(this.displayedProgress * 100)
        if(pct !== this.lastPct && this.statusPctEl)
        {
            this.lastPct = pct
            this.statusPctEl.textContent = `${pct}%`
        }

        const dotStep = Math.floor(t * 4)
        if(dotStep !== this.lastDotStep)
        {
            this.lastDotStep = dotStep
            for(let i = 0; i < this.ellipsisDots.length; i++)
            {
                const dot = this.ellipsisDots[i]
                if(dot) dot.style.opacity = i < dotStep ? '1' : '0'
            }
        }
    }

    tick(timestamp)
    {
        if(this.lastTimestamp === null) this.lastTimestamp = timestamp
        const delta = Math.min(timestamp - this.lastTimestamp, 50)
        this.lastTimestamp = timestamp

        this.elapsedMs = (this.elapsedMs + delta) % DURATION
        this.renderFrame(this.elapsedMs / DURATION)
        this.rafId = window.requestAnimationFrame(this.tick)
    }

    destroy()
    {
        if(this.rafId !== null)
        {
            window.cancelAnimationFrame(this.rafId)
            this.rafId = null
        }
    }
}
