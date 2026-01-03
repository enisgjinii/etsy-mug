import { useEffect, useState } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"

export function useUVMap(modelUrl: string, width: number, height: number) {
    const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)

    useEffect(() => {
        if (!width || !height) return

        const newCanvas = document.createElement("canvas")
        newCanvas.width = width
        newCanvas.height = height
        const ctx = newCanvas.getContext("2d")
        if (!ctx) return

        const loader = new GLTFLoader()
        loader.load(modelUrl, (gltf: any) => {
            ctx.clearRect(0, 0, width, height)
            ctx.strokeStyle = "rgba(0, 0, 0, 0.2)"
            ctx.lineWidth = 1

            gltf.scene.traverse((child: any) => {
                if ((child as THREE.Mesh).isMesh) {
                    const mesh = child as THREE.Mesh
                    const geometry = mesh.geometry

                    if (geometry.attributes.uv) {
                        const uvs = geometry.attributes.uv
                        const index = geometry.index

                        const drawLine = (uv1Index: number, uv2Index: number) => {
                            const x1 = uvs.getX(uv1Index) * width
                            const y1 = (1 - uvs.getY(uv1Index)) * height
                            const x2 = uvs.getX(uv2Index) * width
                            const y2 = (1 - uvs.getY(uv2Index)) * height

                            ctx.beginPath()
                            ctx.moveTo(x1, y1)
                            ctx.lineTo(x2, y2)
                            ctx.stroke()
                        }

                        if (index) {
                            for (let i = 0; i < index.count; i += 3) {
                                drawLine(index.getX(i), index.getX(i + 1))
                                drawLine(index.getX(i + 1), index.getX(i + 2))
                                drawLine(index.getX(i + 2), index.getX(i))
                            }
                        } else {
                            const count = uvs.count
                            for (let i = 0; i < count; i += 3) {
                                drawLine(i, i + 1)
                                drawLine(i + 1, i + 2)
                                drawLine(i + 2, i)
                            }
                        }
                    }
                }
            })
            setCanvas(newCanvas)
        })
    }, [modelUrl, width, height])

    return canvas
}
