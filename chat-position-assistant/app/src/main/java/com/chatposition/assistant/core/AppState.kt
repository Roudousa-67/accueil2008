package com.chatposition.assistant.core

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Réglages (SettingsRepository), partagés entre l'écran et le service.
 * Les valeurs par défaut de la 1.0 privilégient le fonctionnement automatique.
 */
class Prefs(context: Context) {
    private val sp = context.getSharedPreferences("cpa", Context.MODE_PRIVATE)

    private fun bool(key: String, def: Boolean) = sp.getBoolean(key, def)
    private fun put(key: String, v: Boolean) = sp.edit().putBoolean(key, v).apply()

    /** 1. Surveillance automatique. */
    var monitoring: Boolean
        get() = bool("monitoring", true)
        set(v) = put("monitoring", v)

    /** 2. Retour automatique (nouvelle clé en 1.0 : activé par défaut, même après une 0.x). */
    var autoReturn: Boolean
        get() = bool("auto_return_v1", true)
        set(v) = put("auto_return_v1", v)

    /** 3. Protection des vocaux : le vocal en lecture passe avant tout. */
    var voiceProtection: Boolean
        get() = bool("voice_protection", true)
        set(v) = put("voice_protection", v)

    /** 4. Rien hors d'une conversation ouverte. */
    var chatOnly: Boolean
        get() = bool("chat_only", true)
        set(v) = put("chat_only", v)

    /** 5. Point vert dans la conversation. */
    var showDot: Boolean
        get() = bool("show_dot", true)
        set(v) = put("show_dot", v)

    /** 6. Clignotement de l'élément retrouvé. */
    var highlight: Boolean
        get() = bool("highlight", true)
        set(v) = put("highlight", v)

    /** 7. Sensibilité haute : détecter même sans nouveau message. */
    var highSensitivity: Boolean
        get() = bool("high_sensitivity", false)
        set(v) = put("high_sensitivity", v)

    /** 8. Bouton « ↩ Back » de secours quand le retour automatique échoue ou est bloqué. */
    var emergencyButton: Boolean
        get() = bool("emergency_button", true)
        set(v) = put("emergency_button", v)

    /** 9. Journal détaillé (chaque défilement). */
    var verboseLog: Boolean
        get() = bool("verbose_log", true)
        set(v) = put("verbose_log", v)

    // Statistiques conservées entre les redémarrages.
    var statJumps: Int
        get() = sp.getInt("stat_jumps", 0)
        set(v) = sp.edit().putInt("stat_jumps", v).apply()
    var statOk: Int
        get() = sp.getInt("stat_ok", 0)
        set(v) = sp.edit().putInt("stat_ok", v).apply()
    var statFailed: Int
        get() = sp.getInt("stat_failed", 0)
        set(v) = sp.edit().putInt("stat_failed", v).apply()

    fun resetStats() { statJumps = 0; statOk = 0; statFailed = 0 }
}

/**
 * État partagé et journal de diagnostic (DiagnosticLogger).
 * Le journal reste en mémoire vive (perdu à la fermeture) et ne contient que
 * des nombres, des noms de classes et des identifiants de vues : jamais de texte
 * de message, de son, ni de contact.
 */
object AppState {
    private const val MAX = 600
    private val fmt = SimpleDateFormat("HH:mm:ss.SSS", Locale.ROOT)

    private val _log = MutableStateFlow<List<String>>(emptyList())
    val log: StateFlow<List<String>> = _log.asStateFlow()

    private val _status = MutableStateFlow(Status())
    val status: StateFlow<Status> = _status.asStateFlow()

    data class Status(
        val serviceConnected: Boolean = false,
        val connectedSince: Long = 0,
        val disconnections: Int = 0,
        val snapchatForeground: Boolean = false,
        val lastSnapchatSeen: Long = 0,
        val inChat: Boolean = false,
        val restoring: Boolean = false,
        val lastFocus: String = "—",
        val lastMode: Mode = Mode.NONE,
        val lastError: String? = null,
        val jumps: Int = 0,
        val ok: Int = 0,
        val failed: Int = 0,
    )

    fun add(line: String) {
        val entry = fmt.format(Date()) + "  " + line
        _log.value = (_log.value + entry).takeLast(MAX)
    }

    fun clear() { _log.value = emptyList() }

    fun update(f: (Status) -> Status) { _status.value = f(_status.value) }
}
