package com.chatposition.assistant.core

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Réglages, partagés entre l'écran et le service (même processus). */
class Prefs(context: Context) {
    private val sp = context.getSharedPreferences("cpa", Context.MODE_PRIVATE)

    var monitoring: Boolean
        get() = sp.getBoolean("monitoring", true)
        set(v) = sp.edit().putBoolean("monitoring", v).apply()

    var autoReturn: Boolean
        get() = sp.getBoolean("auto_return", false)
        set(v) = sp.edit().putBoolean("auto_return", v).apply()

    /** Vrai = ne rien faire hors d'une conversation ouverte (champ de saisie présent). */
    var chatOnly: Boolean
        get() = sp.getBoolean("chat_only", true)
        set(v) = sp.edit().putBoolean("chat_only", v).apply()

    /** Petit point vert quand l'assistant est actif dans une conversation. */
    var showDot: Boolean
        get() = sp.getBoolean("show_dot", true)
        set(v) = sp.edit().putBoolean("show_dot", v).apply()

    /** Faire clignoter le vocal / message retrouvé. */
    var highlight: Boolean
        get() = sp.getBoolean("highlight", true)
        set(v) = sp.edit().putBoolean("highlight", v).apply()

    /** Vrai = détecter même sans nouveau message (plus de fausses alertes). */
    var highSensitivity: Boolean
        get() = sp.getBoolean("high_sensitivity", false)
        set(v) = sp.edit().putBoolean("high_sensitivity", v).apply()
}

/**
 * Journal de diagnostic en mémoire vive uniquement (perdu à la fermeture).
 * Ne contient que des nombres, des noms de classes et des identifiants de vues :
 * jamais le texte d'un message.
 */
object AppState {
    private const val MAX = 400
    private val fmt = SimpleDateFormat("HH:mm:ss.SSS", Locale.ROOT)

    private val _log = MutableStateFlow<List<String>>(emptyList())
    val log: StateFlow<List<String>> = _log.asStateFlow()

    private val _status = MutableStateFlow(Status())
    val status: StateFlow<Status> = _status.asStateFlow()

    data class Status(
        val serviceConnected: Boolean = false,
        val inChat: Boolean = false,
        val lastFocus: String = "—",
        val lastSnapchatSeen: Long = 0,
        val lastMode: Mode = Mode.NONE,
        val jumpsDetected: Int = 0,
        val restoresOk: Int = 0,
        val restoresFailed: Int = 0,
    )

    fun add(line: String) {
        val entry = fmt.format(Date()) + "  " + line
        _log.value = (_log.value + entry).takeLast(MAX)
    }

    fun clear() { _log.value = emptyList() }

    fun update(f: (Status) -> Status) { _status.value = f(_status.value) }
}
