// swift-tools-version:5.9
/* The app's logic without its screens (sync, course, progress rules, lessons), as a package so it can be built and
   checked on a Mac without Xcode: `swift run HalaCheck` (from ios/HalaCore) runs the same checks as the Android tests.
   The iPhone app compiles these same files as part of itself (see ios/project.yml). */
import PackageDescription

let package = Package(
    name: "HalaCore",
    platforms: [.macOS(.v14), .iOS(.v17)],
    targets: [
        .target(name: "HalaCore"),
        .executableTarget(name: "HalaCheck", dependencies: ["HalaCore"]),
    ]
)
