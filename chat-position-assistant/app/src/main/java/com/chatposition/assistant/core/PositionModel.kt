package com.chatposition.assistant.core

import kotlin.math.abs
import kotlin.math.max

/**
 * Logique pure (sans Android) : modèle de position d'une liste défilante,
 * détection d'un saut automatique vers un bord, et pilotage du retour.
 *
 * Aucune donnée de message n'entre ici : uniquement des nombres
 * (index visibles, nombre d'éléments, scrollY) et une clé de conteneur.
 */

enum class Mode { INDEX, SCROLL, NONE }

/** Bord de la liste : LOW = index 0 / scrollY 0, HIGH = dernier élément / scrollY max. */
enum class Edge { LOW, HIGH }

data class ScrollSample(
    val timeMs: Long,
    val containerKey: String,
    val fromIndex: Int = -1,
    val toIndex: Int = -1,
    val itemCount: Int = -1,
    val scrollY: Int = -1,
    val maxScrollY: Int = -1,
    val viewportPx: Int = 0,
) {
    val mode: Mode
        get() = when {
            itemCount > 0 && fromIndex >= 0 && toIndex >= fromIndex -> Mode.INDEX
            maxScrollY > 0 && scrollY >= 0 -> Mode.SCROLL
            else -> Mode.NONE
        }

    /** Coordonnée comparable entre deux échantillons du même mode. */
    val coord: Int
        get() = if (mode == Mode.INDEX) fromIndex else scrollY

    val maxCoord: Int
        get() = when (mode) {
            Mode.INDEX -> max(0, itemCount - visibleCount)
            Mode.SCROLL -> maxScrollY
            Mode.NONE -> 0
        }

    /** Taille du contenu : sert à voir si un message a été ajouté. */
    val size: Int
        get() = when (mode) {
            Mode.INDEX -> itemCount
            Mode.SCROLL -> maxScrollY
            Mode.NONE -> -1
        }

    val visibleCount: Int
        get() = if (mode == Mode.INDEX) toIndex - fromIndex + 1 else 0

    /** Distance (en unités de coord) en dessous de laquelle on est « près » d'un bord. */
    val nearThreshold: Int
        get() = when (mode) {
            Mode.INDEX -> max(2, visibleCount)
            Mode.SCROLL ->
                if (viewportPx > 0 && maxScrollY >= viewportPx) viewportPx
                else max(2, maxScrollY / 10)
            Mode.NONE -> Int.MAX_VALUE
        }

    private val edgeTolerance: Int
        get() = when (mode) {
            Mode.INDEX -> 0
            Mode.SCROLL -> max(3, nearThreshold / 20)
            Mode.NONE -> 0
        }

    fun distanceTo(edge: Edge): Int = when (mode) {
        Mode.INDEX -> if (edge == Edge.HIGH) (itemCount - 1) - toIndex else fromIndex
        Mode.SCROLL -> if (edge == Edge.HIGH) maxScrollY - scrollY else scrollY
        Mode.NONE -> Int.MAX_VALUE
    }

    /** Bord atteint, ou null si au milieu (ou liste trop courte pour défiler). */
    fun atEdge(): Edge? {
        if (mode == Mode.NONE) return null
        val low = distanceTo(Edge.LOW) <= edgeTolerance
        val high = distanceTo(Edge.HIGH) <= edgeTolerance
        return when {
            low && high -> null
            high -> Edge.HIGH
            low -> Edge.LOW
            else -> null
        }
    }
}

data class Jump(
    /** Position où l'utilisateur lisait juste avant le saut. */
    val reading: ScrollSample,
    /** Position où la liste a atterri. */
    val landed: ScrollSample,
    /** Bord où arrivent les nouveaux messages (appris grâce au saut). */
    val bottomEdge: Edge,
    val grew: Boolean,
)

/**
 * Détecte un défilement automatique vers le bas :
 *  - une rafale d'événements de défilement (écart < burstGapMs),
 *  - qui finit collée à un bord,
 *  - alors qu'avant la rafale on était loin de ce bord,
 *  - et (mode strict) qu'un message a été ajouté récemment (reçu ou envoyé).
 *
 * « Ajouté récemment » : la liste a grandi de peu (≤ smallGrowth éléments,
 * ou moins d'un écran en mode pixels) dans les growthWindowMs précédentes.
 * Un gros ajout d'un coup est un chargement d'historique, pas un message.
 *
 * Limite connue : Android ne dit pas si un défilement vient du doigt ou de
 * l'application. Un geste rapide de l'utilisateur jusqu'en bas au moment
 * précis où un message arrive sera aussi compté.
 */
class JumpDetector(
    var requireGrowth: Boolean = true,
    val burstGapMs: Long = 700,
    val growthWindowMs: Long = 8_000,
    val smallGrowth: Int = 5,
) {

    private var last: ScrollSample? = null
    private var anchor: ScrollSample? = null
    private var lastDirection = 0
    private var reportedThisBurst = false
    private var lastMessageGrowthMs = Long.MIN_VALUE / 2

    /** Mis à vrai pendant que le service ramène lui-même la liste. */
    var suppressed = false

    fun reset() {
        last = null; anchor = null; lastDirection = 0; reportedThisBurst = false
        lastMessageGrowthMs = Long.MIN_VALUE / 2
    }

    private fun isMessageGrowth(before: ScrollSample, after: ScrollSample): Boolean {
        val d = after.size - before.size
        if (d <= 0) return false
        return when (after.mode) {
            Mode.INDEX -> d <= smallGrowth
            Mode.SCROLL -> d <= maxOf(1, if (after.viewportPx > 0) after.viewportPx * 3 / 2 else after.maxScrollY / 4)
            Mode.NONE -> false
        }
    }

    fun onSample(s: ScrollSample): Jump? {
        val prev = last
        last = s
        if (prev == null || prev.containerKey != s.containerKey || prev.mode != s.mode) {
            anchor = s; lastDirection = 0; reportedThisBurst = false
            return null
        }
        if (isMessageGrowth(prev, s)) lastMessageGrowthMs = s.timeMs

        val dir = Integer.signum(s.coord - prev.coord)
        if (s.timeMs - prev.timeMs >= burstGapMs) {
            // La liste était immobile : prev est une position « posée ».
            anchor = prev; lastDirection = dir; reportedThisBurst = false
        } else if (dir != 0 && lastDirection != 0 && dir != lastDirection) {
            // Changement de sens au milieu d'une rafale (ex. : je remonte, puis
            // Snapchat me renvoie en bas) : on repart du point de retournement.
            anchor = prev; reportedThisBurst = false
        }
        if (dir != 0) lastDirection = dir

        if (suppressed || reportedThisBurst || s.mode == Mode.NONE) return null
        val start = anchor ?: return null
        if (start.mode != s.mode) return null
        val edge = s.atEdge() ?: return null
        if (start.distanceTo(edge) <= start.nearThreshold) return null
        val grew = isMessageGrowth(start, s) || s.timeMs - lastMessageGrowthMs <= growthWindowMs
        if (requireGrowth && !grew) return null
        reportedThisBurst = true
        return Jump(start, s, edge, grew)
    }
}

object RestorePlanner {
    /**
     * Coordonnée à viser pour revoir ce que l'utilisateur lisait.
     * Si les nouveaux éléments arrivent côté index 0 (liste inversée),
     * les index de l'ancienne position ont glissé d'autant.
     */
    fun target(reading: ScrollSample, current: ScrollSample, bottomEdge: Edge): Int {
        val growth = max(0, current.size - reading.size)
        val raw = if (bottomEdge == Edge.HIGH) reading.coord else reading.coord + growth
        return raw.coerceIn(0, max(0, current.maxCoord))
    }

    fun reached(current: ScrollSample, target: Int): Boolean = when (current.mode) {
        Mode.INDEX -> target in current.fromIndex..current.toIndex
        Mode.SCROLL -> abs(current.scrollY - target) <=
            max(3, if (current.viewportPx > 0) current.viewportPx / 3 else current.maxScrollY / 30)
        Mode.NONE -> false
    }
}

/**
 * Retour pas à pas avec les actions d'accessibilité « page précédente /
 * page suivante ». Le sens réel d'une action dépend de la liste (inversée
 * ou non) : on le vérifie après chaque pas et on l'inverse une fois si besoin.
 */
class StepRestorer(private val target: Int, private val maxSteps: Int = 60) {

    sealed interface Decision {
        data class Step(val forward: Boolean) : Decision
        data class Done(val exact: Boolean) : Decision
        data class GiveUp(val reason: String) : Decision
    }

    private var forward: Boolean? = null
    private var flipped = false
    private var prevDist: Int? = null
    private var stuck = 0
    var steps = 0
        private set

    fun next(current: ScrollSample): Decision {
        if (current.mode == Mode.NONE) return Decision.GiveUp("position illisible")
        if (RestorePlanner.reached(current, target)) return Decision.Done(exact = true)
        val dist = target - current.coord
        val prev = prevDist
        if (prev != null) {
            if (Integer.signum(dist) != Integer.signum(prev)) return Decision.Done(exact = false)
            when {
                abs(dist) > abs(prev) -> {
                    if (flipped) return Decision.GiveUp("la liste s'éloigne de la cible")
                    forward = !(forward ?: true); flipped = true
                }
                abs(dist) == abs(prev) -> {
                    stuck++
                    if (stuck >= 2) return Decision.GiveUp("la liste ne bouge plus")
                    if (!flipped) { forward = !(forward ?: true); flipped = true }
                }
                else -> stuck = 0
            }
        }
        if (forward == null) forward = dist > 0
        prevDist = dist
        if (steps >= maxSteps) return Decision.GiveUp("trop de pas")
        steps++
        return Decision.Step(forward!!)
    }
}
