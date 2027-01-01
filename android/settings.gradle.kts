pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.PREFER_PROJECT)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "Tugasin"
include(":app")

val capAndroidDir = file("../node_modules/@capacitor/android/capacitor")
if (capAndroidDir.exists()) {
    include(":capacitor-android")
    project(":capacitor-android").projectDir = capAndroidDir
}

val capAppDir = file("../node_modules/@capacitor/app/android")
val capAppDir = file("../node_modules/@capacitor/local-notifications/android")
if (capAppDir.exists()) {
    include(":capacitor-app")
    include(":capacitor-local-notifications")
    project(":capacitor-app").projectDir = capAppDir
    project(":capacitor-local-notifications").projectDir = capAppDir
}
