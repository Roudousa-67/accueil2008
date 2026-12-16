package com.chatposition.assistant.service

import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import com.chatposition.assistant.core.AppState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/**
 * Simulation d'événements d'accessibilité sur le vrai service (Robolectric).
 * Vérifie le câblage et la robustesse, pas le comportement de Snapchat.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class ServiceSmokeTest {

    private fun event(type: Int, pkg: String = ChatPositionService.SNAPCHAT) =
        AccessibilityEvent.obtain(type).apply { packageName = pkg; className = "androidx.recyclerview.widget.RecyclerView" }

    @Test fun evenements_sans_fenetre_active_ne_plantent_pas_et_restent_inactifs() {
        val ctrl = Robolectric.buildService(ChatPositionService::class.java).create()
        val svc = ctrl.get()
        svc.onServiceConnected()
        assertTrue(AppState.status.value.serviceConnected)
        val types = listOf(
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED, AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED,
            AccessibilityEvent.TYPE_VIEW_SCROLLED, AccessibilityEvent.TYPE_VIEW_CLICKED, AccessibilityEvent.TYPE_VIEW_LONG_CLICKED,
        )
        repeat(20) { types.forEach { svc.onAccessibilityEvent(event(it)) } }
        // Une autre appli : ignorée.
        svc.onAccessibilityEvent(event(AccessibilityEvent.TYPE_VIEW_SCROLLED, "com.whatsapp"))
        shadowOf(Looper.getMainLooper()).idleFor(java.time.Duration.ofSeconds(5))
        assertNull(AppState.status.value.lastError)
        // Pas de fenêtre Snapchat au premier plan : jamais « dans une conversation ».
        assertFalse(AppState.status.value.inChat)
    }

    @Test fun deconnexion_puis_reconnexion() {
        val ctrl = Robolectric.buildService(ChatPositionService::class.java).create()
        val svc = ctrl.get()
        svc.onServiceConnected()
        val before = AppState.status.value.disconnections
        svc.onUnbind(null)
        assertFalse(AppState.status.value.serviceConnected)
        assertEquals(before + 1, AppState.status.value.disconnections)
        svc.onAccessibilityEvent(event(AccessibilityEvent.TYPE_VIEW_SCROLLED))   // ignoré, sans plantage
        svc.onServiceConnected()
        assertTrue(AppState.status.value.serviceConnected)
        svc.onDestroy()
        assertFalse(AppState.status.value.serviceConnected)
        assertEquals(before + 2, AppState.status.value.disconnections)
    }
}
