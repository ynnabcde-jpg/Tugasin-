package com.tugasin.app.data

import android.app.Activity
import android.content.pm.PackageManager
import android.os.Build
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialException
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.security.MessageDigest

@CapacitorPlugin(name = "TugasinAuthBridge")
class GoogleAuthPlugin : Plugin() {
    private fun getRuntimeSha1(act: Activity): String {
        return try {
            val certBytes = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val info = act.packageManager.getPackageInfo(
                    act.packageName,
                    PackageManager.GET_SIGNING_CERTIFICATES
                )
                val si = info.signingInfo
                val sigs = if (si?.hasMultipleSigners() == true) {
                    si.apkContentsSigners
                } else {
                    si?.signingCertificateHistory
                }
                sigs?.firstOrNull()?.toByteArray()
            } else {
                @Suppress("DEPRECATION")
                val info = act.packageManager.getPackageInfo(
                    act.packageName,
                    PackageManager.GET_SIGNATURES
                )
                @Suppress("DEPRECATION")
                info.signatures?.firstOrNull()?.toByteArray()
            }
            if (certBytes == null) return "NULL_CERT"
            val digest = MessageDigest.getInstance("SHA-1").digest(certBytes)
            digest.joinToString(":") { "%02X".format(it) }
        } catch (e: Exception) {
            "ERR:${e.javaClass.simpleName}"
        }
    }

    @PluginMethod
    fun signInWithGoogle(call: PluginCall) {
        val webClientId = call.getString("webClientId")?.trim().orEmpty()
        if (webClientId.isEmpty()) {
            call.reject("webClientId kosong.")
            return
        }

        val act = activity ?: run {
            call.reject("Activity Android tidak tersedia.")
            return
        }

        val diag = "pkg=${act.packageName} | sha1=${getRuntimeSha1(act)} | cid=$webClientId"

        CoroutineScope(Dispatchers.Main).launch {
            try {
                val googleIdOption = GetGoogleIdOption.Builder()
                    .setFilterByAuthorizedAccounts(false)
                    .setServerClientId(webClientId)
                    .setAutoSelectEnabled(false)
                    .build()

                val request = GetCredentialRequest.Builder()
                    .addCredentialOption(googleIdOption)
                    .build()

                val credentialManager = CredentialManager.create(act)
                val result = credentialManager.getCredential(
                    context = act,
                    request = request
                )

                val cred = result.credential
                val googleCred = GoogleIdTokenCredential.createFrom(cred.data)
                val payload = JSObject()
                    .put("idToken", googleCred.idToken)
                    .put("email", googleCred.id)
                    .put("name", googleCred.displayName ?: "")
                call.resolve(payload)
            } catch (e: GetCredentialException) {
                call.reject("Login Google gagal [${e.type}]: ${e.errorMessage ?: e.message ?: e.javaClass.simpleName} | $diag")
            } catch (e: Exception) {
                call.reject("Gagal memproses akun Google: ${e.message ?: e.javaClass.simpleName} | $diag")
            }
        }
    }
}
