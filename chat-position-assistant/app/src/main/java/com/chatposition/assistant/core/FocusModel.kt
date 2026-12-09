package com.chatposition.assistant.core

/**
 * « Où j'étais » : l'élément de la conversation que l'utilisateur regardait
 * avant le saut. Identifié seulement par sa position dans la liste
 * (index d'adaptateur), jamais par son contenu.
 */
enum class FocusKind {
    /** Élément touché (ex. : vocal lancé, message appuyé). */
    TAPPED,
    /** Élément dont la barre de progression avançait (vocal en lecture). */
    PLAYING,
    /** À défaut : l'élément au milieu de l'écran. */
    CENTER,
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

class FocusTracker(private val tappedTtlMs: Long = 10 * 60_000L) {
    var tapped: Focus? = null
        private set
    var playing: Focus? = null
        private set
    var center: Focus? = null
        private set
    private var lastProgress: Map<Int, Float> = emptyMap()

    fun reset() { tapped = null; playing = null; center = null; lastProgress = emptyMap() }

    fun onTapped(index: Int, size: Int, key: String, now: Long) {
        tapped = Focus(index, size, FocusKind.TAPPED, now, key)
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
    fun best(key: String, beforeMs: Long): Focus? =
        listOfNotNull(tapped, playing)
            .filter { it.containerKey == key && it.timeMs <= beforeMs }
            .maxByOrNull { it.timeMs }
            ?: center?.takeIf { it.containerKey == key && it.timeMs <= beforeMs }

    companion object {
        /** Index actuel du repère, en tenant compte des messages arrivés depuis. */
        fun currentIndex(focus: Focus, currentSize: Int, bottomEdge: Edge): Int =
            if (bottomEdge == Edge.HIGH) focus.index
            else focus.index + maxOf(0, currentSize - focus.sizeAtCapture)
    }
}
