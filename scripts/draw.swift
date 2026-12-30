// Turns a photograph into a pencil drawing with watercolour, on this Mac, by plain image arithmetic.
//   draw picture.png mask.png out [detail]
// Writes out-paint.png (colour), out-map.png (three grey pictures under each other: the pencil lines, the
// moment each line is drawn, the moment the colour reaches each place) and out-drawn.png (the finished drawing).
import CoreGraphics
import Foundation
import ImageIO

typealias Plane = [Float]
func load(_ path: String) -> (Int, Int, [UInt8]) {
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  let w = img.width, h = img.height
  var px = [UInt8](repeating: 0, count: w * h * 4)
  let c = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  c.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
  return (w, h, px)
}
func save(_ path: String, _ w: Int, _ h: Int, _ px: [UInt8], alpha: Bool) {
  let data = CGDataProvider(data: Data(px) as CFData)!
  let info = CGBitmapInfo(rawValue: alpha ? CGImageAlphaInfo.last.rawValue : CGImageAlphaInfo.noneSkipLast.rawValue)
  let img = CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: info, provider: data, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
  let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, "public.png" as CFString, 1, nil)!
  CGImageDestinationAddImage(d, img, nil)
  CGImageDestinationFinalize(d)
}
let args = CommandLine.arguments
let (W, H, rgb) = load(args[1])
let (_, _, maskPx) = load(args[2])
let detail: Float = args.count > 4 ? Float(args[4])! : 1
let N = W * H
// "scene": the whole picture, not only people. "patch": people, on a piece of paper of their own.
// "ready": already a painting. Its colours stay as they are; only the order of drawing is worked out.
let ready = args.last == "ready"
let scene = ready || (args.count > 5 && args[5] == "scene"), patch = args.count > 5 && !ready
func clamp(_ v: Float, _ a: Float = 0, _ b: Float = 1) -> Float { min(b, max(a, v)) }
func smooth(_ a: Float, _ b: Float, _ v: Float) -> Float { let t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
func byte(_ v: Float) -> UInt8 { UInt8(clamp(v) * 255 + 0.5) }
func rows(_ body: @escaping (Int) -> Void) { DispatchQueue.concurrentPerform(iterations: H, execute: body) }
func make(_ f: @escaping (Int, Int) -> Float) -> Plane {
  var out = Plane(repeating: 0, count: N)
  out.withUnsafeMutableBufferPointer { p in
    let q = UnsafeMutableBufferPointer(rebasing: p[...])
    rows { y in for x in 0..<W { q[y * W + x] = f(x, y) } }
  }
  return out
}
func blur(_ a: Plane, _ s: Float) -> Plane {
  let r = max(1, Int(s * 2.6)); var k = (0...r).map { exp(-Float($0 * $0) / (2 * s * s)) }
  let sum = k[0] + 2 * k[1...].reduce(0, +); k = k.map { $0 / sum }
  let b = make { x, y in var v = a[y * W + x] * k[0]; for i in 1...r { v += k[i] * (a[y * W + max(0, x - i)] + a[y * W + min(W - 1, x + i)]) }; return v }
  return make { x, y in var v = b[y * W + x] * k[0]; for i in 1...r { v += k[i] * (b[max(0, y - i) * W + x] + b[min(H - 1, y + i) * W + x]) }; return v }
}
func at(_ a: Plane, _ x: Float, _ y: Float) -> Float {
  let cx = clamp(x, 0, Float(W) - 1.001), cy = clamp(y, 0, Float(H) - 1.001)
  let ix = Int(cx), iy = Int(cy), fx = cx - Float(ix), fy = cy - Float(iy), i = iy * W + ix
  return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + W] * (1 - fx) + a[i + W + 1] * fx) * fy
}
func hash(_ x: Int, _ y: Int, _ s: Int) -> Float {
  var n = UInt32(truncatingIfNeeded: x &* 374_761_393 &+ y &* 668_265_263 &+ s &* 1_274_126_177)
  n = (n ^ (n >> 13)) &* 1_274_126_177
  return Float((n ^ (n >> 16)) & 0xFFFF) / 65535
}
func noise(_ x: Float, _ y: Float, _ s: Int) -> Float {
  let ix = Int(floor(x)), iy = Int(floor(y)); var fx = x - floor(x), fy = y - floor(y)
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
  return (hash(ix, iy, s) * (1 - fx) + hash(ix + 1, iy, s) * fx) * (1 - fy) + (hash(ix, iy + 1, s) * (1 - fx) + hash(ix + 1, iy + 1, s) * fx) * fy
}
func cloud(_ x: Float, _ y: Float, _ s: Int) -> Float { noise(x, y, s) * 0.5 + noise(x * 2.1, y * 2.1, s + 1) * 0.28 + noise(x * 4.3, y * 4.3, s + 2) * 0.22 }

// Garden showing through between strands of hair belongs to the photograph, not to the drawing.
let raw = make { x, y in
  let i = (y * W + x) * 4, R = Float(rgb[i]) / 255, G = Float(rgb[i + 1]) / 255, B = Float(rgb[i + 2]) / 255
  return Float(maskPx[i]) / 255 * (scene ? 1 : 1 - smooth(0.03, 0.1, G - B) * smooth(-0.05, 0.01, G - R))
}
let mask = scene ? raw : blur(raw, 1.2)
// Outside the people the picture is paper.
var ch = (0..<3).map { c in make { x, y in let i = y * W + x; return Float(rgb[i * 4 + c]) / 255 * mask[i] + 0.96 * (1 - mask[i]) } }
let grain = make { x, y in noise(Float(x) / 1.7, Float(y) / 1.7, 5) * 0.55 + noise(Float(x) / 3.6, Float(y) / 3.6, 9) * 0.45 }

// ---- pencil lines that follow the forms ----
let lum = make { x, y in let i = y * W + x; return 0.3 * ch[0][i] + 0.59 * ch[1][i] + 0.11 * ch[2][i] }
// Evened out, so that dark cloth and dark hair keep their lines too.
let far = blur(lum, 26)
let flat = make { x, y in let i = y * W + x; return clamp(0.5 + (lum[i] - far[i]) / (0.26 + 0.75 * far[i])) }
let g = blur(flat, 1.1)
let gx = make { x, y in g[y * W + min(W - 1, x + 1)] - g[y * W + max(0, x - 1)] }
let gy = make { x, y in g[min(H - 1, y + 1) * W + x] - g[max(0, y - 1) * W + x] }
let e = blur(make { x, y in gx[y * W + x] * gx[y * W + x] }, 2.6)
let f = blur(make { x, y in gx[y * W + x] * gy[y * W + x] }, 2.6)
let k = blur(make { x, y in gy[y * W + x] * gy[y * W + x] }, 2.6)
let angle = make { x, y in let i = y * W + x; return 0.5 * atan2(2 * f[i], e[i] - k[i]) + Float.pi / 2 }
let tx = make { x, y in cos(angle[y * W + x]) }, ty = make { x, y in sin(angle[y * W + x]) }
let sc: Float = 1.0 * detail
let dog = make { x, y in
  let i = y * W + x, nx = -ty[i], ny = tx[i]; var a: Float = 0, b: Float = 0, wa: Float = 0, wb: Float = 0
  for s in -5...5 {
    let d = Float(s), v = at(flat, Float(x) + nx * d, Float(y) + ny * d)
    let p = exp(-d * d / (2 * sc * sc)), q = exp(-d * d / (2 * sc * sc * 2.56))
    a += v * p; b += v * q; wa += p; wb += q
  }
  return a / wa - 0.985 * b / wb
}
let flow = make { x, y in
  var sum = dog[y * W + x], w: Float = 1
  for dir in [Float(1), -1] {
    var px = Float(x), py = Float(y), lx = tx[y * W + x] * dir, ly = ty[y * W + x] * dir
    for s in 1...9 {
      px += lx; py += ly
      if px < 0 || py < 0 || px >= Float(W) || py >= Float(H) { break }
      let j = Int(py) * W + Int(px); var ux = tx[j], uy = ty[j]
      if ux * lx + uy * ly < 0 { ux = -ux; uy = -uy }
      lx = ux; ly = uy
      let q = exp(-Float(s * s) / 40); sum += dog[j] * q; w += q
    }
  }
  return sum / w
}
let inside = blur(mask, 1.5)
var line = make { x, y in
  let i = y * W + x
  let v = flow[i] > 0.004 ? 0 : tanh((0.004 - flow[i]) * 62)
  return clamp(v * 1.2 - 0.16) * smooth(0.25, 0.8, inside[i])
}
// The outline of the figures, drawn a little firmer.
let rim = blur(mask, 1.3)
// Only where the figure really ends, not where a scene fades into the paper.
let steep = make { x, y in return smooth(0.03, 0.12, abs(rim[y * W + min(W - 1, x + 2)] - rim[y * W + max(0, x - 2)]) + abs(rim[min(H - 1, y + 2) * W + x] - rim[max(0, y - 2) * W + x])) }
line = make { x, y in let i = y * W + x; let r = 4 * rim[i] * (1 - rim[i]); return max(line[i], smooth(0.55, 1, r) * 0.5 * steep[i]) }
// Where lines crowd, as in embroidery and hair, each is drawn lighter.
let crowd = blur(line, 11)
line = make { x, y in let i = y * W + x; return line[i] / (1 + max(0, crowd[i] - 0.1) * 3.6) }

// Crumbs shorter than a stroke are rubbed out; the others get a moment at which the pencil runs along them.
var label = [Int32](repeating: -1, count: N), when = Plane(repeating: 2, count: N)
var queue = [Int](), groups = [[Int]]()
let around = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]
for start in 0..<N where line[start] > 0.2 && label[start] < 0 {
  queue = [start]; label[start] = Int32(groups.count); var n = 0
  while n < queue.count { let i = queue[n]; n += 1; let x = i % W
    for o in around { let j = i + o; if j < 0 || j >= N || abs(j % W - x) > 1 || label[j] >= 0 || line[j] <= 0.2 { continue }; label[j] = label[start]; queue.append(j) }
  }
  groups.append(queue)
}
let small = Int(26 * detail)
for (c, group) in groups.enumerated() {
  if group.count < small { for i in group { line[i] *= 0.12 } ; continue }
  var far = [group[0]], n = 0, dist = [group[0]: Float(0)]
  while n < far.count { let i = far[n]; n += 1; let x = i % W, d = dist[i]!
    for (z, o) in around.enumerated() { let j = i + o; if j < 0 || j >= N || abs(j % W - x) > 1 || label[j] != Int32(c) || dist[j] != nil { continue }; dist[j] = d + (z < 4 ? 1 : 1.41); far.append(j) }
  }
  let longest = max(1, dist[far.last!]!)
  let from = Float(group[0] / W) / Float(H) * 0.42 + hash(c, 3, 7) * 0.2
  let span = min(0.38, 0.05 + longest / Float(H) * 0.75)
  for (i, d) in dist { when[i] = min(1, from + d / longest * span) }
}
// Neighbouring soft pixels take the moment of the line they belong to.
for _ in 0..<4 { let old = when; when = make { x, y in let i = y * W + x; if old[i] <= 1 { return old[i] }; var m: Float = 2; for o in around { let j = i + o; if j >= 0 && j < N { m = min(m, old[j]) } }; return m } }
let pencil = make { x, y in let i = y * W + x; return clamp(line[i] * (0.5 + 0.66 * grain[i])) }

// ---- watercolour ----
// Calm areas of one colour with clear borders: the evenest of eight sectors around each point.
func calm(_ src: [Plane], _ r: Int) -> [Plane] {
  var sector = [[(Int, Int, Float)]](repeating: [], count: 8)
  for dy in -r...r { for dx in -r...r where dx * dx + dy * dy <= r * r {
    let w = exp(-Float(dx * dx + dy * dy) / Float(r * r) * 1.4)
    if dx == 0 && dy == 0 { for s in 0..<8 { sector[s].append((0, 0, w)) }; continue }
    let a = (atan2(Float(dy), Float(dx)) + Float.pi) / (Float.pi / 4), s = Int(a) % 8
    sector[s].append((dx, dy, w)); sector[(s + (a - floor(a) > 0.5 ? 1 : 7)) % 8].append((dx, dy, w * 0.5))
  } }
  var out = [Plane](repeating: Plane(repeating: 0, count: N), count: 3)
  var r0 = out[0], r1 = out[1], r2 = out[2]
  r0.withUnsafeMutableBufferPointer { a in r1.withUnsafeMutableBufferPointer { b in r2.withUnsafeMutableBufferPointer { c in
    let A = UnsafeMutableBufferPointer(rebasing: a[...]), B = UnsafeMutableBufferPointer(rebasing: b[...]), C = UnsafeMutableBufferPointer(rebasing: c[...])
    rows { y in for x in 0..<W {
      var tr: Float = 0, tg: Float = 0, tb: Float = 0, tw: Float = 0
      for s in sector {
        var mr: Float = 0, mg: Float = 0, mb: Float = 0, sq: Float = 0, w: Float = 0
        for (dx, dy, q) in s { let j = min(H - 1, max(0, y + dy)) * W + min(W - 1, max(0, x + dx)); let R = src[0][j], G = src[1][j], Bl = src[2][j]
          mr += R * q; mg += G * q; mb += Bl * q; sq += (R * R + G * G + Bl * Bl) * q; w += q }
        mr /= w; mg /= w; mb /= w
        let v = max(0, sq / w - mr * mr - mg * mg - mb * mb), q = 1 / (1 + pow(v * 900, 4))
        tr += mr * q; tg += mg * q; tb += mb * q; tw += q
      }
      A[y * W + x] = tr / tw; B[y * W + x] = tg / tw; C[y * W + x] = tb / tw
    } }
  } } }
  out = [r0, r1, r2]
  return out
}
let r = max(3, Int(5 * detail))
let wash = ready ? ch : calm(calm(ch, r), max(2, r - 2))
let tone = make { x, y in let i = y * W + x; return 0.3 * wash[0][i] + 0.59 * wash[1][i] + 0.11 * wash[2][i] }
let soft = blur(tone, 5)
let wide = blur(mask, 7)
var paint = [UInt8](repeating: 0, count: N * 4), drawn = paint, map = [UInt8](repeating: 255, count: N * 12)
for y in 0..<H { for x in 0..<W {
  let i = y * W + x, X = Float(x), Y = Float(y)
  let big = cloud(X / 95, Y / 95, 31), mid = cloud(X / 24, Y / 24, 47)
  // Light tones stay near the paper; shadows go down in a few soft steps, like layers of wash.
  let t = clamp(pow(tone[i], 0.74) * 0.82 + 0.2)
  let steps: Float = 7, q = t * steps, stepped = (floor(q) + smooth(0.28, 0.72, q - floor(q))) / steps
  let level = t * 0.72 + stepped * 0.28
  let pool = clamp((soft[i] - tone[i]) * 0.9, -0.08, 0.1)
  let vary = (big - 0.5) * 0.2 + (mid - 0.5) * 0.09 + (grain[i] - 0.5) * 0.07
  let lift = clamp(level + vary * (1 - level * 0.6) - pool) / max(0.06, tone[i])
  // Daylight had tinted the black hair blue, and lit the skin unevenly: the brush is calmer there.
  let R = wash[0][i], G = wash[1][i], B = wash[2][i]
  let blue = smooth(0.01, 0.07, B - G) * smooth(0.0, 0.05, G - R), skin = smooth(0.08, 0.2, R - B) * smooth(0, 0.06, G - B)
  let much = (1 - 0.75 * blue) * (1 - 0.2 * skin)
  var c: [Float] = [0, 0, 0]
  for z in 0..<3 { let v = wash[z][i] * lift; let grey = tone[i] * lift; c[z] = clamp(grey + (v - grey) * (0.96 - 0.1 * lift * tone[i]) * much) }
  let top = max(c[0], c[1], c[2]); if top > 0.99 { for z in 0..<3 { c[z] = c[z] / top * 0.99 } }
  // The edge of the colour wanders, now inside the outline, now a little over it.
  let edge = smooth(0.42, 0.62, wide[i] + (cloud(X / 30, Y / 30, 71) - 0.5) * 0.5)
  let low = smooth(0.02, 0.3, (1 - Y / Float(H)) + (cloud(X / 170, Y / 120, 83) - 0.5) * 0.14)
  let ring = edge * (1 - edge) * 0.5 * steep[i]
  // Where the colour thins out there is white paper, not a hole.
  var a = edge * smooth(0.0, 0.13, (1 - Y / Float(H)) + (big - 0.5) * 0.12), strength = low, onPaper: Float = 1
  if patch {
    let u = pow(abs(X / Float(W) * 2 - 1), 3), v = pow(abs(Y / Float(H) * 2 - 1), 3), d = u + v + (cloud(X / 70, Y / 70, 61) - 0.5) * 0.34
    onPaper = 1 - smooth(0.84, 0.9, d); strength = edge * (1 - smooth(0.5, 0.78, d + (mid - 0.5) * 0.2)); a = onPaper
  }
  let paper: [Float] = [0.992, 0.968, 0.935]
  if ready { a = mask[i]; for z in 0..<3 { c[z] = Float(rgb[i * 4 + z]) / 255; paint[i * 4 + z] = rgb[i * 4 + z] } }
  else { for z in 0..<3 { c[z] = clamp(paper[z] * (1 - strength) + c[z] * (1 - ring) * strength); paint[i * 4 + z] = byte(c[z]) } }
  paint[i * 4 + 3] = byte(a)
  let fadeLine = smooth(0, 0.1, (1 - Y / Float(H)) + (cloud(X / 90, Y / 90, 91) - 0.5) * 0.1 - 0.01)
  let p = ready ? pencil[i] : pencil[i] * fadeLine * (patch ? 0.35 * onPaper + 0.65 * strength : 1) * (patch ? smooth(0, 0.3, strength) : 1)
  let ink: [Float] = [0.2, 0.1, 0.17]
  let over = ready ? 0 : p, whole = over + a * (1 - over)
  for z in 0..<3 { drawn[i * 4 + z] = byte(whole > 0 ? (ink[z] * over + c[z] * a * (1 - over)) / whole : 1) }
  drawn[i * 4 + 3] = byte(whole)
  let dx = X / Float(W) - 0.5, dy = Y / Float(H) - 0.3
  let reach = clamp(sqrt(dx * dx + dy * dy) * 0.85 + (big - 0.5) * 0.75 + (mid - 0.5) * 0.28 + 0.12)
  for (row, v) in [p, min(1, when[i]), reach].enumerated() { let m = (row * N + i) * 4; map[m] = byte(v); map[m + 1] = map[m]; map[m + 2] = map[m] }
} }
save(args[3] + "-paint.png", W, H, paint, alpha: true)
save(args[3] + "-map.png", W, H * 3, map, alpha: false)
save(args[3] + "-drawn.png", W, H, drawn, alpha: true)
