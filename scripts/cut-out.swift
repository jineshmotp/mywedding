import Vision
import CoreImage
import AppKit
let ctx = CIContext()
for a in CommandLine.arguments.dropFirst() {
  let url = URL(fileURLWithPath: a)
  let img = CIImage(contentsOf: url)!
  let h = VNImageRequestHandler(ciImage: img)
  let r = VNGenerateForegroundInstanceMaskRequest()
  let q = VNGeneratePersonSegmentationRequest(); q.qualityLevel = .accurate; q.outputPixelFormat = kCVPixelFormatType_OneComponent8
  try h.perform([r, q])
  let base = url.deletingPathExtension().lastPathComponent
  if let o = r.results?.first {
    print(base, "instances", o.allInstances.count)
    let m = CIImage(cvPixelBuffer: try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h))
    try ctx.writePNGRepresentation(of: m, to: URL(fileURLWithPath: base + "-fg.png"), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  }
  if let o = q.results?.first {
    let m = CIImage(cvPixelBuffer: o.pixelBuffer)
    try ctx.writePNGRepresentation(of: m, to: URL(fileURLWithPath: base + "-person.png"), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  }
}
