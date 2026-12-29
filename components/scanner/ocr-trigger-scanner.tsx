"use client"

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Camera,
  Upload,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Image as ImageIcon,
  StopCircle,
  FileSearch,
  ListFilter,
  Copy,
  Check,
} from "lucide-react"
import { matchOCRTriggers, parseIngredientsFromOCR, FlaggedTriggerMatch, OCRWordItem } from "@/lib/ocrScanner"
import { TriggerBlocklistManager } from "./trigger-blocklist-manager"
import { DEFAULT_TRIGGER_BLOCKLIST } from "@/lib/fodmapDictionary"

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB upload limit
const MAX_IMAGE_DIMENSION = 1800 // Downscale huge camera photos for fast WASM OCR

export function OCRTriggerScanner() {
  const [blocklist, setBlocklist] = useState<string[]>([])
  const [isClient, setIsClient] = useState(false)

  // Camera & Image state
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [autoScan, setAutoScan] = useState(false)
  const [capturedImageSrc, setCapturedImageSrc] = useState<string | null>(null)

  // OCR state
  const [isProcessing, setIsProcessing] = useState(false)
  const [progressStatus, setProgressStatus] = useState<string>("")
  const [progressPercent, setProgressPercent] = useState<number>(0)
  const [flaggedMatches, setFlaggedMatches] = useState<FlaggedTriggerMatch[]>([])
  const [scannedWordCount, setScannedWordCount] = useState<number>(0)
  const [rawExtractedText, setRawExtractedText] = useState<string>("")
  const [showRawText, setShowRawText] = useState(false)
  const [hasScanned, setHasScanned] = useState(false)
  const [copiedScan, setCopiedScan] = useState(false)

  // Parse all individual ingredients from OCR text
  const allIngredients = useMemo(() => {
    return parseIngredientsFromOCR(rawExtractedText)
  }, [rawExtractedText])

  // DOM Refs
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const autoScanTimerRef = useRef<NodeJS.Timeout | null>(null)
  const tesseractWorkerRef = useRef<any>(null)

  // Initialize blocklist from localStorage
  useEffect(() => {
    setIsClient(true)
    try {
      const stored = localStorage.getItem("trigger_blocklist")
      if (stored) {
        setBlocklist(JSON.parse(stored))
      } else {
        setBlocklist(DEFAULT_TRIGGER_BLOCKLIST)
        localStorage.setItem("trigger_blocklist", JSON.stringify(DEFAULT_TRIGGER_BLOCKLIST))
      }
    } catch {
      setBlocklist(DEFAULT_TRIGGER_BLOCKLIST)
    }
  }, [])

  const updateBlocklist = (newList: string[]) => {
    setBlocklist(newList)
    try {
      localStorage.setItem("trigger_blocklist", JSON.stringify(newList))
    } catch {
      // Ignore localStorage write error in private modes
    }
  }

  // Cleanup camera stream and auto-scan on unmount
  useEffect(() => {
    return () => {
      stopCamera()
      if (autoScanTimerRef.current) clearInterval(autoScanTimerRef.current)
      if (tesseractWorkerRef.current) {
        tesseractWorkerRef.current.terminate().catch(() => {})
      }
    }
  }, [])

  // Start Camera
  const startCamera = async () => {
    setCameraError(null)
    setCapturedImageSrc(null)
    setFlaggedMatches([])
    setHasScanned(false)

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API is not supported in this browser environment.")
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })

      mediaStreamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setIsCameraActive(true)
    } catch (err: unknown) {
      setCameraError(
        err instanceof Error
          ? err.message
          : "Unable to access camera. Please allow camera permissions or upload a photo."
      )
      setIsCameraActive(false)
    }
  }

  // Stop Camera
  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
    setAutoScan(false)
    if (autoScanTimerRef.current) clearInterval(autoScanTimerRef.current)
  }

  // Worker Initialization
  const getOCRWorker = async () => {
    if (tesseractWorkerRef.current) return tesseractWorkerRef.current

    setProgressStatus("Preparing label scanner...")
    setProgressPercent(15)

    const { createWorker } = await import("tesseract.js")
    const worker = await createWorker("eng")
    tesseractWorkerRef.current = worker
    return worker
  }

  // Draw Bounding Boxes on Overlay Canvas
  const drawBoundingBoxes = useCallback(
    (
      matches: FlaggedTriggerMatch[],
      sourceWidth: number,
      sourceHeight: number,
      renderedWidth: number,
      renderedHeight: number
    ) => {
      const canvas = canvasRef.current
      if (!canvas) return

      canvas.width = renderedWidth
      canvas.height = renderedHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const scaleX = renderedWidth / sourceWidth
      const scaleY = renderedHeight / sourceHeight

      matches.forEach((match) => {
        const x = match.bbox.x0 * scaleX
        const y = match.bbox.y0 * scaleY
        const width = (match.bbox.x1 - match.bbox.x0) * scaleX
        const height = (match.bbox.y1 - match.bbox.y0) * scaleY

        const pad = 3
        const boxX = Math.max(0, x - pad)
        const boxY = Math.max(0, y - pad)
        const boxW = width + pad * 2
        const boxH = height + pad * 2

        // Semi-transparent red highlight fill
        ctx.fillStyle = "rgba(239, 68, 68, 0.35)"
        ctx.fillRect(boxX, boxY, boxW, boxH)

        // Solid red border
        ctx.strokeStyle = "#ef4444"
        ctx.lineWidth = 2.5
        ctx.strokeRect(boxX, boxY, boxW, boxH)

        // Tag label above bounding box
        const labelText = match.triggerWord.toUpperCase()
        ctx.font = "bold 11px sans-serif"
        const textWidth = ctx.measureText(labelText).width
        const labelH = 16
        const labelY = boxY > labelH + 2 ? boxY - labelH - 2 : boxY + boxH + 2

        ctx.fillStyle = "#ef4444"
        ctx.fillRect(boxX, labelY, textWidth + 8, labelH)

        ctx.fillStyle = "#ffffff"
        ctx.fillText(labelText, boxX + 4, labelY + 12)
      })
    },
    []
  )

  // Core OCR Processing Function
  const processImageForOCR = async (imageSource: HTMLCanvasElement | HTMLImageElement) => {
    if (isProcessing) return
    setIsProcessing(true)
    setProgressPercent(30)
    setProgressStatus("Scanning label text...")

    try {
      const worker = await getOCRWorker()

      setProgressPercent(60)
      setProgressStatus("Reading ingredient text...")

      const ret = await worker.recognize(imageSource)
      const data = ret.data

      setProgressPercent(90)
      setProgressStatus("Checking your trigger list...")

      const rawWords: OCRWordItem[] = []
      if (data.words && Array.isArray(data.words)) {
        data.words.forEach((w: any) => {
          if (w.text && w.bbox) {
            rawWords.push({
              text: w.text,
              confidence: w.confidence || 0,
              bbox: {
                x0: w.bbox.x0,
                y0: w.bbox.y0,
                x1: w.bbox.x1,
                y1: w.bbox.y1,
              },
            })
          }
        })
      }

      setScannedWordCount(rawWords.length)
      setRawExtractedText(data.text || "")

      const matches = matchOCRTriggers(rawWords, blocklist)
      setFlaggedMatches(matches)
      setHasScanned(true)

      let sourceWidth = 1280
      let sourceHeight = 720
      let renderedWidth = 600
      let renderedHeight = 400

      if (imageSource instanceof HTMLCanvasElement) {
        sourceWidth = imageSource.width
        sourceHeight = imageSource.height
        renderedWidth = videoRef.current?.clientWidth || imageSource.width
        renderedHeight = videoRef.current?.clientHeight || imageSource.height
      } else if (imageSource instanceof HTMLImageElement) {
        sourceWidth = imageSource.naturalWidth || imageSource.width
        sourceHeight = imageSource.naturalHeight || imageSource.height
        renderedWidth = imageRef.current?.clientWidth || sourceWidth
        renderedHeight = imageRef.current?.clientHeight || sourceHeight
      }

      drawBoundingBoxes(matches, sourceWidth, sourceHeight, renderedWidth, renderedHeight)
    } catch (err: unknown) {
      setCameraError(err instanceof Error ? err.message : "OCR recognition error.")
    } finally {
      setIsProcessing(false)
      setProgressPercent(100)
      setProgressStatus("")
    }
  }

  // Capture Current Video Frame
  const captureAndScanFrame = () => {
    if (!videoRef.current) return

    const video = videoRef.current
    if (video.videoWidth === 0 || video.videoHeight === 0) return

    const tempCanvas = document.createElement("canvas")
    tempCanvas.width = video.videoWidth
    tempCanvas.height = video.videoHeight
    const tempCtx = tempCanvas.getContext("2d")
    if (!tempCtx) return

    tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height)
    processImageForOCR(tempCanvas)
  }

  // Handle Photo Upload / Snap with File Size Validation & Downscaling
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setCameraError(null)
    if (file.size > MAX_UPLOAD_BYTES) {
      setCameraError("Selected image exceeds the 10 MB upload limit. Please choose a smaller photo.")
      return
    }

    stopCamera()
    const reader = new FileReader()
    reader.onload = (event) => {
      const src = event.target?.result as string

      const rawImg = new Image()
      rawImg.onload = () => {
        let targetW = rawImg.naturalWidth
        let targetH = rawImg.naturalHeight

        if (targetW > MAX_IMAGE_DIMENSION || targetH > MAX_IMAGE_DIMENSION) {
          const ratio = Math.min(MAX_IMAGE_DIMENSION / targetW, MAX_IMAGE_DIMENSION / targetH)
          targetW = Math.round(targetW * ratio)
          targetH = Math.round(targetH * ratio)
        }

        const normCanvas = document.createElement("canvas")
        normCanvas.width = targetW
        normCanvas.height = targetH
        const ctx = normCanvas.getContext("2d")
        if (ctx) {
          ctx.drawImage(rawImg, 0, 0, targetW, targetH)
          const optimizedDataUrl = normCanvas.toDataURL("image/jpeg", 0.92)
          setCapturedImageSrc(optimizedDataUrl)
          setFlaggedMatches([])
          setHasScanned(false)

          const finalImg = new Image()
          finalImg.onload = () => {
            processImageForOCR(finalImg)
          }
          finalImg.src = optimizedDataUrl
        } else {
          setCapturedImageSrc(src)
          processImageForOCR(rawImg)
        }
      }
      rawImg.src = src
    }
    reader.readAsDataURL(file)
  }

  // Load Preset Sample Label with Default Triggers for Instant Demonstration
  const loadSampleLabel = () => {
    stopCamera()
    setCameraError(null)

    const sampleCanvas = document.createElement("canvas")
    sampleCanvas.width = 900
    sampleCanvas.height = 560
    const ctx = sampleCanvas.getContext("2d")
    if (!ctx) return

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, sampleCanvas.width, sampleCanvas.height)

    // Outer card border
    ctx.strokeStyle = "#111827"
    ctx.lineWidth = 4
    ctx.strokeRect(30, 25, sampleCanvas.width - 60, sampleCanvas.height - 50)

    ctx.fillStyle = "#111827"
    ctx.font = "bold 30px sans-serif"
    ctx.fillText("INGREDIENTS LABEL", 50, 75)

    ctx.strokeStyle = "#d1d5db"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(50, 95)
    ctx.lineTo(sampleCanvas.width - 50, 95)
    ctx.stroke()

    ctx.fillStyle = "#111827"
    ctx.font = "bold 21px sans-serif"

    // Multi-line ingredient words with explicit positioning for exact bounding box demonstration
    const lineTexts = [
      "Ingredients: Water, Cane Sugar, Whey Protein, Maltodextrin, Garlic Powder,",
      "High Fructose Corn Syrup, Wheat Flour, Lactose, Carrageenan, Xanthan Gum,",
      "Natural Flavors, Polysorbate 80, Inulin (Chicory Root), Sorbitol, Salt,",
      "Citric Acid, Caffeine, Sodium Benzoate (Preservative).",
    ]

    const rawWords: OCRWordItem[] = []
    const startY = 145
    const lineHeight = 55
    const startX = 50

    lineTexts.forEach((lineStr, lineIdx) => {
      const y = startY + lineIdx * lineHeight
      ctx.fillText(lineStr, startX, y)

      // Measure words in this line to compute exact bounding boxes
      const tokens = lineStr.split(" ")
      let currentX = startX

      tokens.forEach((token) => {
        const wordWidth = ctx.measureText(token).width
        rawWords.push({
          text: token,
          confidence: 96,
          bbox: {
            x0: Math.round(currentX),
            y0: Math.round(y - 24),
            x1: Math.round(currentX + wordWidth),
            y1: Math.round(y + 8),
          },
        })
        currentX += wordWidth + ctx.measureText(" ").width
      })
    })

    const dataUrl = sampleCanvas.toDataURL("image/png")
    setCapturedImageSrc(dataUrl)

    const rawFullText = lineTexts.join(" ")
    setRawExtractedText(rawFullText)
    setScannedWordCount(rawWords.length)

    // Match against the user's active blocklist
    const matches = matchOCRTriggers(rawWords, blocklist)
    setFlaggedMatches(matches)
    setHasScanned(true)
    setIsProcessing(false)
    setProgressPercent(100)
    setProgressStatus("")

    // Draw red bounding boxes immediately onto the overlay canvas
    setTimeout(() => {
      const renderedW = imageRef.current?.clientWidth || sampleCanvas.width
      const renderedH = imageRef.current?.clientHeight || sampleCanvas.height
      drawBoundingBoxes(matches, sampleCanvas.width, sampleCanvas.height, renderedW, renderedH)
    }, 60)
  }

  const handleCopyScanSummary = () => {
    const lines = [
      `Flare to Care: Food Label Scan Summary`,
      `Flagged Triggers (${flaggedMatches.length}): ${
        flaggedMatches.length > 0 ? flaggedMatches.map((m) => m.triggerWord).join(", ") : "None"
      }`,
      `All Detected Ingredients (${allIngredients.length}): ${allIngredients.join(", ")}`,
    ]
    navigator.clipboard.writeText(lines.join("\n"))
    setCopiedScan(true)
    setTimeout(() => setCopiedScan(false), 2000)
  }

  // Auto-scan timer effect
  useEffect(() => {
    if (autoScan && isCameraActive) {
      autoScanTimerRef.current = setInterval(() => {
        if (!isProcessing) {
          captureAndScanFrame()
        }
      }, 2000)
    } else {
      if (autoScanTimerRef.current) clearInterval(autoScanTimerRef.current)
    }
    return () => {
      if (autoScanTimerRef.current) clearInterval(autoScanTimerRef.current)
    }
  }, [autoScan, isCameraActive, isProcessing])

  // Redraw canvas if window resizes
  useEffect(() => {
    const handleResize = () => {
      if (flaggedMatches.length > 0) {
        if (capturedImageSrc && imageRef.current) {
          drawBoundingBoxes(
            flaggedMatches,
            imageRef.current.naturalWidth,
            imageRef.current.naturalHeight,
            imageRef.current.clientWidth,
            imageRef.current.clientHeight
          )
        } else if (videoRef.current) {
          drawBoundingBoxes(
            flaggedMatches,
            videoRef.current.videoWidth || 1280,
            videoRef.current.videoHeight || 720,
            videoRef.current.clientWidth,
            videoRef.current.clientHeight
          )
        }
      }
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [flaggedMatches, capturedImageSrc, drawBoundingBoxes])

  if (!isClient) return null

  return (
    <div className="space-y-8 w-full max-w-4xl mx-auto">
      {/* High-Contrast #d9c8fa Section Header */}
      <div className="lavender-hero-banner p-6 sm:p-8 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
          <Camera className="h-3.5 w-3.5 text-[#4c1d95]" />
          100% Private • Stays on Your Device
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl">
          Food Label &amp; Menu Scanner
        </h1>
        <p className="text-sm sm:text-base font-semibold max-w-xl">
          Snap a photo or use your camera to highlight hidden food triggers in seconds.
        </p>
      </div>

      {/* Main Scanner Card */}
      <div className="editorial-card p-5 sm:p-6 space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-secondary/70 rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-2">
            {!isCameraActive ? (
              <Button type="button" onClick={startCamera} className="text-xs sm:text-sm h-9 font-extrabold">
                <Camera className="h-4 w-4 mr-1.5" />
                Start Live Camera
              </Button>
            ) : (
              <Button
                type="button"
                variant="destructive"
                onClick={stopCamera}
                className="text-xs sm:text-sm h-9 font-extrabold"
              >
                <StopCircle className="h-4 w-4 mr-1.5" />
                Stop Camera
              </Button>
            )}

            {/* Upload Button */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs sm:text-sm h-9 bg-card font-extrabold border-2"
            >
              <Upload className="h-4 w-4 mr-1.5" />
              Upload / Snap Photo
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={loadSampleLabel}
              className="text-xs sm:text-sm h-9 text-foreground font-extrabold hover:bg-card"
            >
              Try Sample Label
            </Button>
          </div>

          {/* Auto Scan Toggle (for active camera) */}
          {isCameraActive && (
            <div className="flex items-center gap-2 pl-2">
              <Switch id="auto-scan" checked={autoScan} onCheckedChange={setAutoScan} />
              <Label htmlFor="auto-scan" className="text-xs text-foreground font-bold cursor-pointer">
                Auto-Scan (2s)
              </Label>
            </div>
          )}
        </div>

        {/* Camera / Upload Error Display */}
        {cameraError && (
          <div
            role="alert"
            className="p-3.5 bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-900 text-red-900 dark:text-red-200 text-sm rounded-lg flex items-start gap-2.5"
          >
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-xs sm:text-sm">Scanner Notice</p>
              <p className="text-xs mt-0.5 font-medium">{cameraError}</p>
            </div>
          </div>
        )}

        {/* Scanner Viewport */}
        <div className="relative w-full rounded-xl overflow-hidden bg-neutral-950 border border-border min-h-[280px] flex items-center justify-center">
          {/* Live Video Element */}
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-auto max-h-[500px] object-contain ${isCameraActive ? "block" : "hidden"}`}
          />

          {/* Static Uploaded Image Element */}
          {capturedImageSrc && !isCameraActive && (
            <img
              ref={imageRef}
              src={capturedImageSrc}
              alt="Scanned Ingredient Label"
              className="w-full h-auto max-h-[500px] object-contain block"
            />
          )}

          {/* HTML5 Overlay Canvas for red highlight bounding boxes */}
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
          />

          {/* Empty State when no camera or image loaded */}
          {!isCameraActive && !capturedImageSrc && (
            <div className="text-center p-8 text-neutral-200">
              <ImageIcon className="h-12 w-12 mx-auto mb-3 text-neutral-300" />
              <h4 className="font-editorial text-white text-xl mb-1">Ready to Scan a Label</h4>
              <p className="text-xs text-neutral-300 max-w-xs mx-auto mb-5 font-medium">
                Start your camera or upload a photo of any ingredient list or menu.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button onClick={startCamera} size="sm" className="text-xs font-extrabold">
                  <Camera className="h-3.5 w-3.5 mr-1.5" />
                  Open Camera
                </Button>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  size="sm"
                  variant="outline"
                  className="bg-neutral-900 border-neutral-700 text-white hover:bg-neutral-800 text-xs font-extrabold"
                >
                  <Upload className="h-3.5 w-3.5 mr-1.5" />
                  Upload Photo
                </Button>
              </div>
            </div>
          )}

          {/* Processing Overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-neutral-950/85 backdrop-blur-xs flex flex-col items-center justify-center z-20 text-white p-4">
              <RefreshCw className="h-7 w-7 text-white animate-spin mb-3" />
              <p className="font-bold text-sm">{progressStatus || "Reading Label..."}</p>
              <div className="w-48 bg-neutral-800 h-2 rounded-full overflow-hidden mt-3 border border-neutral-700">
                <div
                  className="bg-[#d9c8fa] h-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Bar for Live Camera Frame Capture */}
        {isCameraActive && (
          <div className="flex justify-center">
            <Button
              type="button"
              onClick={captureAndScanFrame}
              disabled={isProcessing}
              size="lg"
              className="font-extrabold px-8"
            >
              Scan Current Frame
            </Button>
          </div>
        )}

        {/* Scan Results Summary Drawer */}
        {hasScanned && (
          <div className="space-y-4 pt-2">
            <div className="p-5 rounded-xl border border-border bg-secondary/40 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-start gap-3">
                  {flaggedMatches.length > 0 ? (
                    <div className="p-2 bg-red-100 dark:bg-red-950/60 rounded-lg text-red-700 dark:text-red-300 mt-0.5">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                  ) : (
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-950/60 rounded-lg text-emerald-700 dark:text-emerald-300 mt-0.5">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-editorial text-xl text-foreground">
                      {flaggedMatches.length > 0
                        ? `${flaggedMatches.length} Trigger${
                            flaggedMatches.length === 1 ? "" : "s"
                          } Flagged on Label`
                        : "No Triggers Detected"}
                    </h3>
                    <p className="text-xs text-foreground font-medium mt-0.5">
                      {flaggedMatches.length > 0
                        ? "Flagged ingredients are outlined in red on the photo above."
                        : `Checked ${scannedWordCount} words against ${blocklist.length} watched triggers.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyScanSummary}
                    className="h-8 text-xs bg-card font-extrabold"
                  >
                    {copiedScan ? (
                      <>
                        <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 mr-1" />
                        Copy Results
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* 1. Flagged Blacklist Triggers */}
              {flaggedMatches.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-extrabold text-red-700 dark:text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Flagged Triggers ({flaggedMatches.length}):
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {flaggedMatches.map((match) => (
                      <div
                        key={match.id}
                        className="bg-card p-3 rounded-lg border-2 border-red-300 dark:border-red-900/70 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-red-800 dark:text-red-200">{match.triggerWord}</span>
                          <span className="text-foreground font-medium ml-1.5">
                            (&ldquo;{match.detectedText}&rdquo;)
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold">
                          Flagged
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. All Detected Ingredients Below Blacklisted Items */}
              <div className="space-y-2.5 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <ListFilter className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                    All Detected Ingredients {allIngredients.length > 0 && `(${allIngredients.length})`}:
                  </p>
                </div>

                {allIngredients.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {allIngredients.map((ingredient, idx) => {
                      const isFlagged = flaggedMatches.some(
                        (m) =>
                          ingredient.toLowerCase().includes(m.triggerWord.toLowerCase()) ||
                          m.detectedText.toLowerCase().includes(ingredient.toLowerCase())
                      )

                      return (
                        <span
                          key={idx}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${
                            isFlagged
                              ? "bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200 border-red-300 dark:border-red-800"
                              : "bg-card text-foreground border-border"
                          }`}
                        >
                          {isFlagged ? (
                            <AlertTriangle className="h-3 w-3 text-red-600 shrink-0" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                          )}
                          <span>{ingredient}</span>
                        </span>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-foreground font-medium bg-card p-3 rounded-lg border border-border">
                    {rawExtractedText ? (
                      <p className="whitespace-pre-wrap">{rawExtractedText}</p>
                    ) : (
                      <p>
                        No clear ingredients found. Try holding the camera closer or uploading a clearer photo.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Toggle Raw Text */}
              <div className="pt-2 border-t border-border flex justify-between items-center text-xs">
                <button
                  type="button"
                  onClick={() => setShowRawText(!showRawText)}
                  className="text-foreground hover:underline font-extrabold inline-flex items-center gap-1"
                >
                  <FileSearch className="h-3.5 w-3.5" />
                  {showRawText ? "Hide Full Label Text" : "View Full Label Text"}
                </button>
                <span className="text-foreground font-semibold">{scannedWordCount} words read</span>
              </div>

              {showRawText && (
                <div className="p-3 bg-card rounded-lg border border-border text-xs text-foreground font-medium whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {rawExtractedText || "No readable text found."}
                </div>
              )}

              {/* 3. Mandatory Missing Ingredients Disclaimer at the Bottom */}
              <div className="p-3.5 rounded-lg bg-card border-2 border-border text-xs leading-relaxed flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-foreground font-medium">
                  <strong className="font-extrabold">Label Scan Disclaimer: </strong>
                  This list might not contain all the ingredients, and there might be more that the scanner missed due to curved packaging, lighting, or small print. Always check the physical package before eating.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Trigger Blocklist Manager Section */}
      <TriggerBlocklistManager blocklist={blocklist} onUpdateBlocklist={updateBlocklist} />
    </div>
  )
}
