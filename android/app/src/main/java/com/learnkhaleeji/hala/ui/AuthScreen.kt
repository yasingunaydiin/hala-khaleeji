package com.learnkhaleeji.hala.ui

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.auth.FirebaseAuthException
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.userProfileChangeRequest
import com.learnkhaleeji.hala.Hala
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

/* Sign in and create account (src/account/authView.js): email and password, or Google with the phone's own account sheet */
private val ERR = mapOf(
    "ERROR_INVALID_CREDENTIAL" to "That email and password don’t match. Try again or reset your password.",
    "ERROR_WRONG_PASSWORD" to "That email and password don’t match. Try again or reset your password.",
    "ERROR_USER_NOT_FOUND" to "That email and password don’t match. Try again or reset your password.",
    "ERROR_EMAIL_ALREADY_IN_USE" to "That email already has an account. Sign in instead.",
    "ERROR_INVALID_EMAIL" to "Enter a valid email address.",
    "ERROR_WEAK_PASSWORD" to "Choose a longer password.",
    "ERROR_TOO_MANY_REQUESTS" to "Too many tries. Wait a minute, then try again.",
)
fun errText(e: Exception) = when (e) {
    is FirebaseAuthException -> ERR[e.errorCode] ?: "Something went wrong. Try again."
    is com.google.firebase.FirebaseNetworkException -> "Could not reach the sign-in server. Check your connection."
    else -> "Something went wrong. Try again."
}

@Composable fun AuthScreen(startMode: String = "in") {
    val c = LocalHala.current; val ctx = LocalContext.current; val scope = rememberCoroutineScope()
    var mode by remember { mutableStateOf(startMode) }   /* in, up, forgot */
    var name by remember { mutableStateOf("") }; var email by remember { mutableStateOf("") }; var pw by remember { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }; var bad by remember { mutableStateOf(false) }; var busy by remember { mutableStateOf(false) }
    val auth = Hala.auth
    fun say(t: String, err: Boolean = false) { msg = t; bad = err }
    StatusIcons(light = c.dark)

    Column(Modifier.fillMaxSize().background(c.wool).verticalScroll(rememberScrollState()).statusBarsPadding().imePadding().padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(24.dp))
        Text("هلا", style = ArStyle, fontSize = 56.sp, color = c.red)
        Spacer(Modifier.height(8.dp))
        HCard(Modifier.widthIn(max = 460.dp).fillMaxWidth()) {
            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (mode != "forgot") Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.wool)) {
                    listOf("up" to "Create account", "in" to "Sign in").forEach { (k, t) ->
                        Box(Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).background(if (mode == k) c.card else c.wool)
                            .clickable { mode = k; say("") }.padding(12.dp), contentAlignment = Alignment.Center) {
                            Text(t, fontWeight = if (mode == k) FontWeight.Bold else FontWeight.Normal, color = if (mode == k) c.ink else c.mut)
                        }
                    }
                }
                Text(when (mode) { "up" -> "Create your account"; "forgot" -> "Reset your password"; else -> "Welcome back" }, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                Text(when (mode) { "up" -> "Save your rug, XP and streak, and pick up on any device."; "forgot" -> "We will email you a link to set a new password."
                    else -> "Sign in to keep your rug, XP and streak on every device." }, color = c.mut)
                val tf = OutlinedTextFieldDefaults.colors(focusedBorderColor = c.red, unfocusedBorderColor = c.line, focusedLabelColor = c.red, cursorColor = c.red)
                if (mode == "up") OutlinedTextField(name, { name = it }, label = { Text("Your name") }, singleLine = true, colors = tf, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(email, { email = it }, label = { Text("Email") }, singleLine = true, colors = tf, modifier = Modifier.fillMaxWidth(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next))
                if (mode != "forgot") OutlinedTextField(pw, { pw = it }, label = { Text("Password") }, singleLine = true, colors = tf, modifier = Modifier.fillMaxWidth(),
                    visualTransformation = PasswordVisualTransformation(), keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done))
                if (msg.isNotEmpty()) Text(msg, color = if (bad) c.bad else c.ok, fontSize = 14.sp)
                HalaButton(when (mode) { "up" -> "Create account"; "forgot" -> "Send reset link"; else -> "Sign in" }, Modifier.fillMaxWidth(), enabled = !busy && auth != null) {
                    val em = email.trim()
                    if (!Regex("^\\S+@\\S+\\.\\S+$").matches(em)) { say("Enter a valid email address.", true); return@HalaButton }
                    if (mode != "forgot" && pw.length < 8) { say("Passwords need at least 8 characters.", true); return@HalaButton }
                    busy = true; say(when (mode) { "up" -> "Creating your account…"; "forgot" -> "Sending…"; else -> "Signing in…" })
                    scope.launch {
                        try {
                            when (mode) {
                                "in" -> auth!!.signInWithEmailAndPassword(em, pw).await()
                                "up" -> {
                                    val r = auth!!.createUserWithEmailAndPassword(em, pw).await()
                                    if (name.isNotBlank()) r.user?.updateProfile(userProfileChangeRequest { displayName = name.trim() })?.await()
                                    r.user?.sendEmailVerification()
                                }
                                else -> {
                                    runCatching { auth!!.sendPasswordResetEmail(em).await() }
                                    say("If that email has an account, a reset link is on its way. After you set a new password, sign in here.")
                                }
                            }
                        } catch (e: Exception) { say(errText(e), true) }
                        busy = false
                    }
                }
                if (mode == "in") Text("Forgot your password?", color = c.acc, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { mode = "forgot"; say("") })
                if (mode == "forgot") Text("Back to sign in", color = c.acc, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { mode = "in"; say("") })
                if (mode != "forgot") {
                    Text("or", color = c.mut, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    HalaButton("Continue with Google", Modifier.fillMaxWidth(), ghost = true, enabled = !busy && auth != null) {
                        busy = true; say("Opening Google…")
                        scope.launch {
                            try { googleSignIn(ctx); say("") }
                            catch (e: GetCredentialCancellationException) { say("") }
                            catch (e: Exception) { say(if (e is FirebaseAuthException) errText(e) else "Google sign-in didn’t work. Try again, or use your email.", true) }
                            busy = false
                        }
                    }
                }
                if (auth == null) Text("Accounts aren’t set up in this build yet (google-services.json is missing).", color = c.mut, fontSize = 13.sp)
            }
        }
    }
}

/* Google's own account sheet gives an ID token: a credential for Firebase, to sign in or to confirm it's you */
suspend fun googleCredential(ctx: Context): com.google.firebase.auth.AuthCredential {
    val id = ctx.resources.getIdentifier("default_web_client_id", "string", ctx.packageName)
    require(id != 0) { "no web client id" }
    val opt = GetSignInWithGoogleOption.Builder(ctx.getString(id)).build()
    val res = CredentialManager.create(ctx).getCredential(ctx, GetCredentialRequest.Builder().addCredentialOption(opt).build())
    return GoogleAuthProvider.getCredential(GoogleIdTokenCredential.createFrom(res.credential.data).idToken, null)
}
private suspend fun googleSignIn(ctx: Context) {
    Hala.auth!!.signInWithCredential(googleCredential(ctx)).await()
}
