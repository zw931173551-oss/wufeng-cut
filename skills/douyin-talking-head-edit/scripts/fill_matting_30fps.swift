import Foundation
import AVFoundation
import CoreImage
import Vision

// Usage: fill_matting_30fps <source.mov> <out_dir> <frame_idx_list_file>
let args = CommandLine.arguments
if args.count < 4 {
    fputs("Usage: fill_matting_30fps <source.mov> <out_dir> <frames.txt>\n", stderr)
    exit(2)
}

let movPath = args[1]
let outDir = URL(fileURLWithPath: args[2], isDirectory: true)
let framesText = try String(contentsOfFile: args[3], encoding: .utf8)
let needed = Set(
    framesText
        .split(whereSeparator: { $0.isWhitespace || $0 == "," })
        .compactMap { Int($0) }
)
if needed.isEmpty {
    print("No matting frames requested.")
    exit(0)
}
let maxNeeded = needed.max() ?? 0
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

let asset = AVURLAsset(url: URL(fileURLWithPath: movPath))
guard let track = asset.tracks(withMediaType: .video).first else {
    fputs("No video track in \(movPath)\n", stderr)
    exit(1)
}

let reader = try AVAssetReader(asset: asset)
let outputSettings: [String: Any] = [
    kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32BGRA)
]
let trackOut = AVAssetReaderTrackOutput(track: track, outputSettings: outputSettings)
trackOut.alwaysCopiesSampleData = false
reader.add(trackOut)
guard reader.startReading() else {
    fputs("AVAssetReader failed to start: \(String(describing: reader.error))\n", stderr)
    exit(1)
}

let ctx = CIContext(options: [.useSoftwareRenderer: false])
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let segReq = VNGeneratePersonSegmentationRequest()
segReq.qualityLevel = .balanced
segReq.outputPixelFormat = kCVPixelFormatType_OneComponent8

var frameIdx = 0
var written = 0
var skippedExisting = 0

while let sample = trackOut.copyNextSampleBuffer() {
    defer { frameIdx += 1 }
    if frameIdx > maxNeeded {
        reader.cancelReading()
        break
    }
    if !needed.contains(frameIdx) {
        continue
    }
    let outUrl = outDir.appendingPathComponent(String(format: "fg_%04d.png", frameIdx))
    if FileManager.default.fileExists(atPath: outUrl.path) {
        skippedExisting += 1
        continue
    }
    guard let pb = CMSampleBufferGetImageBuffer(sample) else { continue }
    let src = CIImage(cvPixelBuffer: pb)
    let ext = src.extent
    let handler = VNImageRequestHandler(cvPixelBuffer: pb, options: [:])
    try handler.perform([segReq])
    guard let maskPB = segReq.results?.first?.pixelBuffer else {
        fputs("Segmentation failed at frame \(frameIdx)\n", stderr)
        exit(1)
    }
    var mask = CIImage(cvPixelBuffer: maskPB)
    // Scale mask to exact video dimensions (1080x1440)
    let sx = ext.width / mask.extent.width
    let sy = ext.height / mask.extent.height
    mask = mask.transformed(by: CGAffineTransform(scaleX: sx, y: sy)).cropped(to: ext)
    if let erode = CIFilter(name: "CIMorphologyMinimum") {
        erode.setValue(mask, forKey: kCIInputImageKey)
        erode.setValue(0.8, forKey: kCIInputRadiusKey)
        if let m2 = erode.outputImage?.cropped(to: ext) { mask = m2 }
    }
    if let blur = CIFilter(name: "CIGaussianBlur") {
        blur.setValue(mask, forKey: kCIInputImageKey)
        blur.setValue(0.7, forKey: kCIInputRadiusKey)
        if let m3 = blur.outputImage?.cropped(to: ext) { mask = m3 }
    }
    let clearBg = CIImage(color: CIColor(red: 0, green: 0, blue: 0, alpha: 0)).cropped(to: ext)
    guard let blend = CIFilter(name: "CIBlendWithMask") else { exit(1) }
    blend.setValue(src, forKey: kCIInputImageKey)
    blend.setValue(clearBg, forKey: kCIInputBackgroundImageKey)
    blend.setValue(mask, forKey: kCIInputMaskImageKey)
    guard let result = blend.outputImage?.cropped(to: ext) else { exit(1) }
    try ctx.writePNGRepresentation(of: result, to: outUrl, format: .RGBA8, colorSpace: cs, options: [:])
    written += 1
    if written % 60 == 0 {
        print("MATTING_PROGRESS: \(written) frames written (at src \(frameIdx))")
    }
}

print("MATTING_DONE: written=\(written), skipped=\(skippedExisting), total_needed=\(needed.count)")
