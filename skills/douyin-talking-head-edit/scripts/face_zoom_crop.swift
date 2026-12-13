import Foundation
import Vision
import AppKit

// Usage: face_zoom_crop <in.jpg> <out_zoom.jpg> [out_w] [out_h] [scale_factor]
let args = CommandLine.arguments
if args.count < 3 {
    fputs("Usage: face_zoom_crop <in> <out> [w=360] [h=360] [padFactor=1.9]\n", stderr)
    exit(2)
}

let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let outW = args.count > 3 ? (Int(args[3]) ?? 360) : 360
let outH = args.count > 4 ? (Int(args[4]) ?? 360) : 360
let padFactor = args.count > 5 ? (Double(args[5]) ?? 1.9) : 1.9

guard let data = try? Data(contentsOf: inURL),
      let rep = NSBitmapImageRep(data: data),
      let cg = rep.cgImage else {
    fputs("Failed to load \(args[1])\n", stderr)
    exit(1)
}

let imgW = Double(cg.width)
let imgH = Double(cg.height)

let req = VNDetectFaceRectanglesRequest()
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
try? handler.perform([req])

var cropRect: CGRect
if let face = (req.results ?? []).max(by: { ($0.boundingBox.width * $0.boundingBox.height) < ($1.boundingBox.width * $1.boundingBox.height) }) {
    let bb = face.boundingBox
    // Vision boundingBox origin is bottom-left; CGImage.cropping origin is top-left
    let fx = bb.origin.x * imgW
    let fyTop = (1.0 - bb.origin.y - bb.size.height) * imgH
    let fw = bb.size.width * imgW
    let fh = bb.size.height * imgH
    let cx = fx + fw * 0.5
    let cy = fyTop + fh * 0.45
    let side = min(min(imgW, imgH), max(fw, fh) * padFactor)
    let x0 = max(0.0, min(imgW - side, cx - side * 0.5))
    let y0 = max(0.0, min(imgH - side, cy - side * 0.5))
    cropRect = CGRect(x: x0, y: y0, width: side, height: side)
    fputs("FACE_FOUND \(inURL.lastPathComponent): cx=\(Int(cx)) cy=\(Int(cy)) side=\(Int(side))\n", stderr)
} else {
    // Fallback lower-right region if portrait is bottom-right
    let side = min(imgW, imgH) * 0.35
    let x0 = max(0.0, imgW * 0.62 - side * 0.5)
    let y0 = max(0.0, imgH * 0.52 - side * 0.5)
    cropRect = CGRect(x: x0, y: y0, width: side, height: side)
    fputs("FACE_FALLBACK \(inURL.lastPathComponent)\n", stderr)
}

guard let cropped = cg.cropping(to: cropRect) else {
    exit(1)
}

let colorSpace = CGColorSpaceCreateDeviceRGB()
guard let ctx = CGContext(
    data: nil,
    width: outW,
    height: outH,
    bitsPerComponent: 8,
    bytesPerRow: 0,
    space: colorSpace,
    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
) else {
    exit(1)
}
ctx.interpolationQuality = .high
ctx.draw(cropped, in: CGRect(x: 0, y: 0, width: outW, height: outH))

guard let scaled = ctx.makeImage() else { exit(1) }
let outRep = NSBitmapImageRep(cgImage: scaled)
guard let jpgData = outRep.representation(using: .jpeg, properties: [.compressionFactor: 0.94]) else {
    exit(1)
}
try jpgData.write(to: outURL)
