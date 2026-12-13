import Foundation
import CoreGraphics
import ImageIO

struct StillMetrics: Codable {
    let file: String
    let width: Int
    let height: Int
    let topHalfFgPct: Double
    let centerOfMassX: Double
    let centerOffsetX: Double
    let bottomBlackPct: Double
    let sideDarkSeamPct: Double
    let passed: Bool
    let issues: [String]
}

func loadCGImage(path: String) -> CGImage? {
    let url = URL(fileURLWithPath: path)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        return nil
    }
    return img
}

func inspectImage(path: String, checkCenter: Bool) -> StillMetrics? {
    guard let cg = loadCGImage(path: path) else { return nil }
    let w = cg.width
    let h = cg.height
    let bytesPerPixel = 4
    let bytesPerRow = bytesPerPixel * w
    var raw = [UInt8](repeating: 0, count: h * bytesPerRow)
    guard let ctx = CGContext(
        data: &raw,
        width: w,
        height: h,
        bitsPerComponent: 8,
        bytesPerRow: bytesPerRow,
        space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ) else { return nil }
    ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))

    @inline(__always)
    func pixel(_ x: Int, _ y: Int) -> (Int, Int, Int) {
        let idx = y * bytesPerRow + x * 4
        return (Int(raw[idx]), Int(raw[idx + 1]), Int(raw[idx + 2]))
    }

    // Estimate background color from outer margin samples around y=160..900
    var bgR = 0, bgG = 0, bgB = 0, bgCount = 0
    for y in stride(from: Int(Double(h) * 0.14), to: Int(Double(h) * 0.65), by: 16) {
        for x in [12, 24, w - 25, w - 13] {
            let (r, g, b) = pixel(x, y)
            bgR += r; bgG += g; bgB += b; bgCount += 1
        }
    }
    bgR /= max(1, bgCount); bgG /= max(1, bgCount); bgB /= max(1, bgCount)

    // 1. Top half foreground density (y = 150..640 on 1080x1440)
    let yTop0 = Int(Double(h) * (150.0 / 1440.0))
    let yTop1 = Int(Double(h) * (640.0 / 1440.0))
    let xSafe0 = Int(Double(w) * 0.05)
    let xSafe1 = Int(Double(w) * 0.95)
    var topTotal = 0
    var topFg = 0
    var sumX = 0.0
    var sumW = 0.0

    for y in stride(from: yTop0, to: yTop1, by: 4) {
        for x in stride(from: xSafe0, to: xSafe1, by: 4) {
            let (r, g, b) = pixel(x, y)
            let diff = abs(r - bgR) + abs(g - bgG) + abs(b - bgB)
            topTotal += 1
            if diff > 42 {
                topFg += 1
                let weight = Double(min(255, diff))
                sumX += Double(x) * weight
                sumW += weight
            }
        }
    }

    // Also include middle band (y = 150..820) for horizontal centering of main graphic stage
    let yMid1 = Int(Double(h) * (820.0 / 1440.0))
    var midSumX = 0.0
    var midSumW = 0.0
    for y in stride(from: yTop0, to: yMid1, by: 4) {
        for x in stride(from: xSafe0, to: xSafe1, by: 4) {
            let (r, g, b) = pixel(x, y)
            let diff = abs(r - bgR) + abs(g - bgG) + abs(b - bgB)
            if diff > 48 {
                let weight = Double(min(255, diff))
                midSumX += Double(x) * weight
                midSumW += weight
            }
        }
    }

    // 2. Bottom black-bar crop check (y = 1040..1430)
    let yBot0 = Int(Double(h) * (1040.0 / 1440.0))
    let yBot1 = Int(Double(h) * (1430.0 / 1440.0))
    var botTotal = 0
    var botBlack = 0
    for y in stride(from: yBot0, to: yBot1, by: 4) {
        for x in stride(from: Int(Double(w) * 0.08), to: Int(Double(w) * 0.92), by: 6) {
            let (r, g, b) = pixel(x, y)
            botTotal += 1
            if r <= 12 && g <= 12 && b <= 12 {
                botBlack += 1
            }
        }
    }

    // 3. Side black pillarbox check (x = 0..36 & w-36..w, y = 200..800)
    var sideTotal = 0
    var sideBlack = 0
    for y in stride(from: Int(Double(h) * 0.16), to: Int(Double(h) * 0.56), by: 6) {
        for x in [4, 12, 20, w - 21, w - 13, w - 5] {
            let (r, g, b) = pixel(x, y)
            sideTotal += 1
            if r <= 6 && g <= 6 && b <= 6 {
                sideBlack += 1
            }
        }
    }

    let topHalfFgPct = Double(topFg) / Double(max(1, topTotal)) * 100.0
    let cx = midSumW > 0 ? (midSumX / midSumW) : (Double(w) / 2.0)
    let offsetX = cx - (Double(w) / 2.0)
    let bottomBlackPct = Double(botBlack) / Double(max(1, botTotal)) * 100.0
    let sideDarkSeamPct = Double(sideBlack) / Double(max(1, sideTotal)) * 100.0

    var issues: [String] = []
    if topHalfFgPct < 5.5 {
        issues.append(String(format: "TOP_EMPTY: topHalfFg=%.1f%% (<5.5%%)", topHalfFgPct))
    }
    if bottomBlackPct > 78.0 {
        issues.append(String(format: "BOTTOM_BLACK_BAR: %.1f%% (>78%%)", bottomBlackPct))
    }
    if sideDarkSeamPct > 85.0 {
        issues.append(String(format: "SIDE_PILLARBOX: %.1f%% (>85%%)", sideDarkSeamPct))
    }
    let centerLimit = Double(w) * 0.042
    if checkCenter && abs(offsetX) > centerLimit {
        issues.append(String(format: "OFF_CENTER_X: cx=%.1f (offset=%+.1fpx, limit=+-%.0fpx)", cx, offsetX, centerLimit))
    }

    return StillMetrics(
        file: URL(fileURLWithPath: path).lastPathComponent,
        width: w,
        height: h,
        topHalfFgPct: (topHalfFgPct * 10).rounded() / 10,
        centerOfMassX: (cx * 10).rounded() / 10,
        centerOffsetX: (offsetX * 10).rounded() / 10,
        bottomBlackPct: (bottomBlackPct * 10).rounded() / 10,
        sideDarkSeamPct: (sideDarkSeamPct * 10).rounded() / 10,
        passed: issues.isEmpty,
        issues: issues
    )
}

var args = Array(CommandLine.arguments.dropFirst())
var checkCenter = false
if let idx = args.firstIndex(of: "--check-center") {
    checkCenter = true
    args.remove(at: idx)
}

if args.isEmpty {
    fputs("Usage: inspect_stills [--check-center] <img1.png> [img2.png ...]\n", stderr)
    exit(2)
}

var results: [StillMetrics] = []
var anyFail = false
for p in args {
    if let m = inspectImage(path: p, checkCenter: checkCenter) {
        results.append(m)
        if !m.passed { anyFail = true }
    } else {
        fputs("ERROR: Failed to read \(p)\n", stderr)
        anyFail = true
    }
}

let enc = JSONEncoder()
enc.outputFormatting = [.prettyPrinted, .sortedKeys]
if let data = try? enc.encode(results), let s = String(data: data, encoding: .utf8) {
    print(s)
}
exit(anyFail ? 1 : 0)
