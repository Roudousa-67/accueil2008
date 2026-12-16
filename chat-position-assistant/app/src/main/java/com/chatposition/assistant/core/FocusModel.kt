package com.chatposition.assistant.core

/**
 * « Où j'étais » : l'élément de la conversation que l'utilisateur regardait
 * avant le saut. Identifié seulement par sa position dans la liste
 * (index d'adaptateur), jamais par son contenu.
 *
 * Priorités : 1) vocal en cours de lecture, 2) dernier élément touché
 * (vocal ou message), 3) élément au milieu de l'écran.
 */
enum class FocusKind {
    /** Élément dont la barre de progression avance (vocal en lecture). */
    PLAYING,
    /** Vocal touché (il contient une barre de progression). */
    VOICE_TAPPED,
    /** Message touché. */
    TAPPED,
    /** À défaut : l'élément au milieu de l'écran. */
    CENTER;

    val isVoice get() = this == PLAYING || this == VOICE_TAPPED
}

data class Focus(
    val index: Int,
    val sizeAtCapture: Int,
    val kind: FocusKind,
    val timeMs: Long,
    val containerKey: String,
)

/** Élément visible, relevé sans lire son texte. */
data class VisibleItem(
    val index: Int,
    val top: Int,
    val bottom: Int,
    /** Valeur courante d'une barre de progression dans l'élément, ou null. */
    val progress: Float?,
)

class FocusTracker(
    private val tappedTtlMs: Long = 10 * 60_000L,
    /** Un vocal est « en lecture » si sa barre a bougé dans ce délai. */
    private val playingFreshMs: Long = 3_000L,
) {
    var tapped: Focus? = null
        private set
    var playing: Focus? = null
        private set
    var center: Focus? = null
        private set
    private var lastProgress: Map<Int, Float> = emptyMap()

    fun reset() { tapped = null; playing = null; center = null; lastProgress = emptyMap() }

    fun onTapped(index: Int, size: Int, key: String, now: Long, isVoice: Boolean = false) {
        tapped = Focus(index, size, if (isVoice) FocusKind.VOICE_TAPPED else FocusKind.TAPPED, now, key)
    }

    /**
     * Des éléments ont été insérés avant ceux qu'on voit (historique chargé en
     * haut, ou message ajouté côté index 0 d'une liste inversée) : les index
     * mémorisés glissent d'autant.
     */
    fun shift(key: String, delta: Int) {
        fun Focus.moved() = if (containerKey == key) copy(index = index + delta, sizeAtCapture = sizeAtCapture + delta) else this
        tapped = tapped?.moved(); playing = playing?.moved(); center = center?.moved()
        lastProgress = lastProgress.mapKeys { it.key + delta }
    }

    /**
     * Relevé périodique de la liste immobile.
     * @param viewportCenter centre vertical de la liste (coordonnées écran)
     */
    fun onSnapshot(items: List<VisibleItem>, viewportCenter: Int, size: Int, key: String, now: Long) {
        if (items.isEmpty()) return
        val visible = items.map { it.index }.toSet()
        // Un élément touché qui a quitté l'écran n'est plus « où je suis ».
        tapped?.let { if (it.containerKey != key || it.index !in visible || now - it.timeMs > tappedTtlMs) tapped = null }
        playing?.let { if (it.containerKey != key || it.index !in visible) playing = null }

        val progressNow = items.mapNotNull { i -> i.progress?.let { i.index to it } }.toMap()
        val moving = progressNow.entries.firstOrNull { (idx, v) -> lastProgress[idx]?.let { it != v } == true }
        if (moving != null) playing = Focus(moving.key, size, FocusKind.PLAYING, now, key)
        lastProgress = progressNow

        val mid = items.minByOrNull { item ->
            when {
                viewportCenter in item.top..item.bottom -> 0
                viewportCenter < item.top -> item.top - viewportCenter
                else -> viewportCenter - item.bottom
            }
        }
        if (mid != null) center = Focus(mid.index, size, FocusKind.CENTER, now, key)
    }

    /** Meilleur repère connu avant `beforeMs` pour ce conteneur. */
    fun best(key: String, beforeMs: Long, voiceProtection: Boolean = true): Focus? {
        fun Focus?.ok() = this?.takeIf { it.containerKey == key && it.timeMs <= beforeMs }
        val p = playing.ok()
        if (voiceProtection && p != null && beforeMs - p.timeMs <= playingFreshMs) return p
        val t = tapped.ok()
        if (t != null && (voiceProtection || !t.kind.isVoice)) return t
        if (t != null) return t.copy(kind = FocusKind.TAPPED)
        return center.ok()
    }

    companion object {
        /** Index actuel du repère, en tenant compte des messages arrivés depuis (non déjà suivis). */
        fun currentIndex(focus: Focus, currentSize: Int, bottomEdge: Edge): Int =
            if (bottomEdge == Edge.HIGH) focus.index
            else focus.index + maxOf(0, currentSize - focus.sizeAtCapture)
    }
}
