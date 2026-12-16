package com.chatposition.assistant.ui

import android.graphics.Bitmap
import android.graphics.Canvas
import android.provider.Settings
import androidx.test.core.app.ApplicationProvider
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Mode
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import android.os.Looper
import java.io.File

/**
 * Captures de l'écran réel de l'appli (rendu Compose par Robolectric),
 * seulement quand on passe -Pscreenshots=<dossier>. Ce n'est pas un test de Snapchat.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "ar-w360dp-h1900dp-xxhdpi")
class ScreenshotTest {

    @Test fun captureDashboard() {
        val dir = System.getProperty("screenshots").orEmpty()
        assumeTrue(dir.isNotEmpty())
        val ctx = ApplicationProvider.getApplicationContext<android.app.Application>()
        Settings.Secure.putString(
            ctx.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
            "com.chatposition.assistant/com.chatposition.assistant.service.ChatPositionService"
        )
        AppState.update { it.copy(serviceConnected = true, snapchatForeground = true, inChat = true, lastFocus = "PLAYING#41", lastMode = Mode.INDEX, jumps = 7, ok = 6, failed = 1) }
        val activity = Robolectric.buildActivity(MainActivity::class.java).setup().get()
        shadowOf(Looper.getMainLooper()).idle()
        val root = activity.window.decorView
        val bmp = Bitmap.createBitmap(root.width, root.height, Bitmap.Config.ARGB_8888)
        root.draw(Canvas(bmp))
        File(dir).mkdirs()
        File(dir, "dashboard.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
}
