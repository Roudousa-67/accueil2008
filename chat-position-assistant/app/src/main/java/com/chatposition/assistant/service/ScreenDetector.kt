package com.chatposition.assistant.service

import android.view.accessibility.AccessibilityNodeInfo

/**
 * Reconnaît une conversation Snapchat sans lire de texte.
 *
 * Conversation = Snapchat au premier plan
 *   + un champ de saisie visible (la zone « Envoyer un Chat »)
 *   + une grande liste défilante (les messages) ou des identifiants de vue de type chat/message
 *   + pas d'aperçu caméra / lecteur plein écran.
 * Dans le doute (écran caméra, stories, Spotlight, profil, réglages, liste des amis) : non.
 */
class ScreenDetector(private val screenHeight: Int) {

    data class Verdict(val foreground: Boolean, val chat: Boolean, val reason: String)

    private var composer: AccessibilityNodeInfo? = null
    var list: AccessibilityNodeInfo? = null
        private set

    fun forget() { composer = null; list = null }

    fun evaluate(root: AccessibilityNodeInfo?, chatOnly: Boolean): Verdict {
        if (root == null || root.packageName?.toString() != ChatPositionService.SNAPCHAT) {
            return Verdict(false, false, "Snapchat pas au premier plan")
        }
        // Chemin rapide : les deux repères de la dernière fois sont toujours là.
        val c = composer
        val l = list
        if (c != null && l != null && c.refresh() && l.refresh() && c.isEditable && c.isVisibleToUser &&
            l.isVisibleToUser && c.windowId == root.windowId
        ) return Verdict(true, true, "conversation (repères inchangés)")
        composer = null; list = null
        if (!chatOnly) return Verdict(true, true, "mode « tout Snapchat »")

        var camera = false
        var hint = false
        var bestList: AccessibilityNodeInfo? = null
        var bestH = 0
        val queue = ArrayDeque<AccessibilityNodeInfo>().apply { add(root) }
        var seen = 0
        while (queue.isNotEmpty() && seen < 700) {
            val n = queue.removeFirst(); seen++
            val h = NodeTools.bounds(n).height()
            if (composer == null && n.isEditable && n.isVisibleToUser) composer = n
            if (n.isScrollable && n.isVisibleToUser && h >= screenHeight * 2 / 5 && h > bestH) { bestList = n; bestH = h }
            val cls = n.className?.toString() ?: ""
            val id = n.viewIdResourceName?.lowercase() ?: ""
            if (h >= screenHeight * 3 / 5 && (cls.endsWith("SurfaceView") || cls.endsWith("TextureView") ||
                    id.contains("camera") || id.contains("capture"))) camera = true
            if (id.contains("chat") || id.contains("message") || id.contains("conversation")) hint = true
            for (i in 0 until n.childCount) n.getChild(i)?.let { queue.add(it) }
        }
        list = bestList
        val chat = composer != null && !camera && (bestList != null || hint)
        val reason = when {
            camera -> "caméra ou lecteur plein écran"
            composer == null -> "pas de champ de saisie"
            !chat -> "pas de liste de messages"
            else -> "conversation"
        }
        if (!chat) composer = null
        return Verdict(true, chat, reason)
    }
}
