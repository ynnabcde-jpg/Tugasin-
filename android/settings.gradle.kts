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
if (capAppDir.exists()) {
    include(":capacitor-app")
    project(":capacitor-app").projectDir = capAppDir
}

val capLocalNotifDir = file("../node_modules/@capacitor/local-notifications/android")
if (capLocalNotifDir.exists()) {
    include(":capacitor-local-notifications")
    project(":capacitor-local-notifications").projectDir = capLocalNotifDir
}
