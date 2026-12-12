plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val webAssetsDir = layout.buildDirectory.dir("generated/webAssets/assets")

val syncWebAssets by tasks.registering(Sync::class) {
    from(rootProject.file("..")) {
        include(
            "index.html",
            "jsqr.min.js",
            "manifest.json",
            "student.jpg",
            "icons/**",
            "sounds/**"
        )
    }
    into(webAssetsDir)
}

android {
    namespace = "com.lpu.lputouch"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.lpu.lputouch"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("generated/webAssets"))
}

tasks.named("preBuild").configure {
    dependsOn(syncWebAssets)
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.1")
    implementation("androidx.biometric:biometric:1.1.0")
    implementation("androidx.webkit:webkit:1.11.0")
}
