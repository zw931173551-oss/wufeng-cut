// Emit only geometric/photometric measurements. No face images or decoded QR payloads.
import Foundation
import Vision
import AVFoundation

let input = AVURLAsset(url: URL(fileURLWithPath:CommandLine.arguments[1]))
let top = Int(CommandLine.arguments[2])!
guard let video = input.tracks(withMediaType:.video).first else {exit(2)}
let reader = try AVAssetReader(asset:input)
let stream = AVAssetReaderTrackOutput(track:video,outputSettings:[
 kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_420YpCbCr8BiPlanarFullRange])
stream.alwaysCopiesSampleData=false
reader.add(stream)
guard reader.startReading() else {exit(3)}
let qr = VNDetectBarcodesRequest()
qr.symbologies=[.qr,.microQR]
let face = VNDetectFaceRectanglesRequest()
var frame=0
while let sample = stream.copyNextSampleBuffer() {
 try autoreleasepool {
  guard let pix = CMSampleBufferGetImageBuffer(sample), CVPixelBufferGetWidth(pix)==1080,
        CVPixelBufferGetHeight(pix)==1440, top>=22, top<=1350 else {exit(4)}
  try VNImageRequestHandler(cvPixelBuffer:pix,orientation:.up).perform([face,qr])
  var boxes=[[Int]]()
  for detection in face.results ?? [] {
    let t=detection.boundingBox
    boxes.append([Int(t.midX*1080),Int((1-t.midY)*1440),Int(t.width*1080),Int(t.height*1440)])
  }
  CVPixelBufferLockBaseAddress(pix,.readOnly)
  defer {CVPixelBufferUnlockBaseAddress(pix,.readOnly)}
  let strideY = CVPixelBufferGetBytesPerRowOfPlane(pix,0)
  let buf=CVPixelBufferGetBaseAddressOfPlane(pix,0)!.assumingMemoryBound(to:UInt8.self)
  var bright=0, diffs=[Int](), contrast=0
  for x in 64..<1016 {
   var line=0,base=0,plank=0,above=0, peak=0
   for y in 6...22 {
    let p=Int(buf[(top+y)*strideY+x])
    if p>163 {bright+=1}
    peak=max(p,peak)
    plank+=p
    above+=Int(buf[(top+y-20)*strideY+x])
   }
   for y in 30...32 {line+=Int(buf[(top+y)*strideY+x])}
   for y in 35...37 {base+=Int(buf[(top+y)*strideY+x])}
   if abs(line-base)>39 {contrast+=1}
   if peak < 150 {
    diffs.append(plank-above)
   }
  }
  diffs.sort()
  let obj:[String:Any]=["n":frame,"faces":boxes,"qr":(qr.results ?? []).count,
    "bright":bright,"line":contrast,"delta":diffs.isEmpty ? 0 : Double(diffs[diffs.count/2])/17.0,
    "pts":CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sample))]
  print(String(data:try JSONSerialization.data(withJSONObject:obj),encoding:.utf8)!)
  frame+=1
 }
}
if reader.status != .completed || frame==0 {exit(5)}
