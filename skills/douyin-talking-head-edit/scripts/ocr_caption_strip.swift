import Foundation
import Vision
import AppKit

let args = CommandLine.arguments
if args.count < 2 {
    fputs("Usage: ocr_caption_strip <img1.jpg> [img2.jpg ...]\n", stderr)
    exit(2)
}

var results: [String: String] = [:]

for imgPath in args.dropFirst() {
    let url = URL(fileURLWithPath: imgPath)
    let key = url.lastPathComponent
    guard let data = try? Data(contentsOf: url),
          let rep = NSBitmapImageRep(data: data),
          let cgFull = rep.cgImage else {
        results[key] = ""
        continue
    }

    let passes: [(CGRect, Bool)] = [
        (CGRect(x: 20, y: 1020, width: 1040, height: 220), true),
        (CGRect(x: 20, y: 1020, width: 1040, height: 220), false),
        (CGRect(x: 40, y: 1040, width: 1000, height: 180), true),
    ]

    var joined = ""
    for (cropRect, langCorr) in passes {
        let cgTarget = cgFull.cropping(to: cropRect) ?? cgFull
        let req = VNRecognizeTextRequest()
        req.recognitionLanguages = ["zh-Hans", "en-US"]
        req.recognitionLevel = .accurate
        req.usesLanguageCorrection = langCorr

        let handler = VNImageRequestHandler(cgImage: cgTarget, options: [:])
        try? handler.perform([req])

        let obsList = (req.results ?? []).sorted { a, b in
            if abs(a.boundingBox.minY - b.boundingBox.minY) > 0.08 {
                return a.boundingBox.minY > b.boundingBox.minY
            }
            return a.boundingBox.minX < b.boundingBox.minX
        }
        let texts = obsList.compactMap { $0.topCandidates(1).first?.string.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }
        if !texts.isEmpty {
            joined = texts.joined(separator: " ")
            break
        }
    }
    results[key] = joined
}

let outData = try JSONSerialization.data(withJSONObject: results, options: [.prettyPrinted, .sortedKeys])
print(String(data: outData, encoding: .utf8)!)
