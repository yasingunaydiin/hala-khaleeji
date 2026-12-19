import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}
/* Firebase settings come from google-services.json (Firebase console > Project settings > Your apps > Android).
   Until it is there, the app builds and runs without accounts. */
if (file("google-services.json").exists()) apply(plugin = "com.google.gms.google-services")

/* The upload key for the Play Store stays outside the repo: ~/.hala-keys/keystore.properties
   (storeFile, storePassword, keyAlias, keyPassword). Without it a release build is left unsigned. */
val signing = Properties()
File(System.getProperty("user.home"), ".hala-keys/keystore.properties").takeIf { it.exists() }?.inputStream()?.use { signing.load(it) }

android {
    namespace = "com.learnkhaleeji.hala"
    compileSdk { version = release(37) { minorApiLevel = 2 } }

    defaultConfig {
        applicationId = "com.learnkhaleeji.hala"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
    }
    signingConfigs {
        if (signing.isNotEmpty()) create("upload") {
            storeFile = file(signing.getProperty("storeFile"))
            storePassword = signing.getProperty("storePassword")
            keyAlias = signing.getProperty("keyAlias")
            keyPassword = signing.getProperty("keyPassword")
        }
    }
    buildTypes {
        release {
            signingConfigs.findByName("upload")?.let { signingConfig = it }
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
    buildFeatures { compose = true; buildConfig = true }
    /* the recordings: public/audio of the website, packed into the app as they are (already compressed) */
    sourceSets["main"].assets.directories.add(layout.buildDirectory.dir("generated/halaAudio").get().asFile.path)
    androidResources { noCompress += listOf("m4a") }
    testOptions { unitTests.isReturnDefaultValues = true }
}

val copyAudio by tasks.registering(Sync::class) {
    from(rootProject.file("../public/audio"))
    into(layout.buildDirectory.dir("generated/halaAudio/audio"))
}
/* the course, from the website's src/data (tools/export-app.js) */
val exportContent by tasks.registering(Exec::class) {
    workingDir = rootProject.file("..")
    commandLine("node", "tools/export-app.js")
    inputs.dir(rootProject.file("../src/data")); inputs.file(rootProject.file("../tools/export-app.js"))
    outputs.dir(file("src/main/assets/content"))
}
tasks.named("preBuild") { dependsOn(copyAudio, exportContent) }

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    debugImplementation("androidx.compose.ui:ui-tooling")
    implementation("androidx.activity:activity-compose:1.13.0")
    implementation("androidx.core:core-ktx:1.20.0")
    implementation("androidx.core:core-splashscreen:1.2.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.11.1")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.1")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.11.0")

    implementation(platform("com.google.firebase:firebase-bom:35.3.0"))
    implementation("com.google.firebase:firebase-auth")
    implementation("com.google.firebase:firebase-firestore")
    implementation("androidx.credentials:credentials:1.6.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.6.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.2.1")

    testImplementation("junit:junit:4.13.2")
}
