import CoreGraphics
import Foundation
let args=CommandLine.arguments
let point=CGPoint(x:Double(args[1])!,y:Double(args[2])!)
CGEvent(mouseEventSource:nil,mouseType:.mouseMoved,mouseCursorPosition:point,mouseButton:.left)!.post(tap:.cghidEventTap)
Thread.sleep(forTimeInterval:0.12)
CGEvent(mouseEventSource:nil,mouseType:.leftMouseDown,mouseCursorPosition:point,mouseButton:.left)!.post(tap:.cghidEventTap)
Thread.sleep(forTimeInterval:0.08)
CGEvent(mouseEventSource:nil,mouseType:.leftMouseUp,mouseCursorPosition:point,mouseButton:.left)!.post(tap:.cghidEventTap)
