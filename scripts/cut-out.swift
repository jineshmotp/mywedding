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
    // "left-" at the start of a name: only the person furthest to the left.
    var wanted = o.allInstances
    if base.hasPrefix("left-") {
      var best = Double.infinity
      for i in o.allInstances {
        let one = CIImage(cvPixelBuffer: try o.generateScaledMaskForImage(forInstances: [i], from: h))
        let sum = { (r: CGRect) -> Double in
          let a = one.cropped(to: r).applyingFilter("CIAreaAverage", parameters: ["inputExtent": CIVector(cgRect: r)])
          var p = [Float](repeating: 0, count: 4)
          ctx.render(a, toBitmap: &p, rowBytes: 16, bounds: CGRect(x: 0, y: 0, width: 1, height: 1), format: .RGBAf, colorSpace: nil)
          return Double(p[0])
        }
        let e = one.extent
        let l = sum(CGRect(x: 0, y: 0, width: e.width / 2, height: e.height)), r = sum(CGRect(x: e.width / 2, y: 0, width: e.width / 2, height: e.height))
        if r / max(l, 1e-6) < best { best = r / max(l, 1e-6); wanted = [i] }
      }
    }
    let m = CIImage(cvPixelBuffer: try o.generateScaledMaskForImage(forInstances: wanted, from: h))
    try ctx.writePNGRepresentation(of: m, to: URL(fileURLWithPath: base + "-fg.png"), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  }
  if let o = q.results?.first {
    let m = CIImage(cvPixelBuffer: o.pixelBuffer)
    try ctx.writePNGRepresentation(of: m, to: URL(fileURLWithPath: base + "-person.png"), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  }
}
