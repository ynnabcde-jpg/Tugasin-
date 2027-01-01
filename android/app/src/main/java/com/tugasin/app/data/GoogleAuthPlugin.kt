package com.tugasin.app.data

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

@CapacitorPlugin(name = "TugasinAuthBridge")
class GoogleAuthPlugin : Plugin() {
    @PluginMethod
    fun signInWithGoogle(call: PluginCall) {
        val webClientId = call.getString("webClientId")
            ?.trim()
            .orEmpty()
            .replace(Regex("^https?://", RegexOption.IGNORE_CASE), "")
            .trimEnd('/')
        if (webClientId.isEmpty()) {
            call.reject("webClientId kosong.")
            return
        }

        val act = activity ?: run {
            call.reject("Activity Android tidak tersedia.")
            return
        }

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
                call.reject("Login Google dibatalkan atau gagal: ${e.errorMessage ?: e.message ?: e.javaClass.simpleName}")
            } catch (e: Exception) {
                call.reject("Gagal memproses akun Google: ${e.message ?: e.javaClass.simpleName}")
            }
        }
    }
}
