// QR-Codes als SVG (Mac-Bordmittel): swift werkzeuge/qr.swift <adresse> <datei.svg> [<adresse> <datei.svg> …]
// Aufgerufen von werkzeuge/pdfs.py.
import CoreImage
import Foundation

let a = Array(CommandLine.arguments.dropFirst())
let kontext = CIContext()
for i in stride(from: 0, to: a.count - 1, by: 2) {
    let f = CIFilter(name: "CIQRCodeGenerator")!
    f.setValue(a[i].data(using: .utf8)!, forKey: "inputMessage")
    f.setValue("L", forKey: "inputCorrectionLevel")
    let bild = f.outputImage!, n = Int(bild.extent.width)
    var p = [UInt8](repeating: 0, count: n * n * 4)
    kontext.render(bild, toBitmap: &p, rowBytes: n * 4, bounds: bild.extent, format: .RGBA8,
                   colorSpace: CGColorSpace(name: CGColorSpace.sRGB))
    var pfad = ""
    for y in 0..<n {
        var x = 0
        while x < n {
            if p[(y * n + x) * 4] > 127 { x += 1; continue }
            let start = x
            while x < n && p[(y * n + x) * 4] < 128 { x += 1 }
            pfad += "M\(start) \(y)h\(x - start)v1h-\(x - start)z"
        }
    }
    // ein Modul Rand liefert das Bild mit, der Rest der Ruhezone ist weißes Papier
    let svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 \(n) \(n)\" shape-rendering=\"crispEdges\"><path fill=\"#fff\" d=\"M0 0h\(n)v\(n)H0z\"/><path d=\"\(pfad)\"/></svg>\n"
    try! svg.write(toFile: a[i + 1], atomically: true, encoding: .utf8)
    print("\(n) Module  \(a[i])")
}
