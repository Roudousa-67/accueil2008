package com.chatposition.assistant.service

import android.graphics.Rect
import android.view.accessibility.AccessibilityNodeInfo
import com.chatposition.assistant.core.Edge
import com.chatposition.assistant.core.Mode
import com.chatposition.assistant.core.ScrollSample
import com.chatposition.assistant.core.VisibleItem

/**
 * Lecture de la structure de la liste, sans jamais lire de texte :
 * bornes à l'écran, index d'éléments, valeur de barre de progression.
 */
object NodeTools {

    fun keyOf(node: AccessibilityNodeInfo): String =
        "${node.windowId}|${node.className}|${node.viewIdResourceName ?: ""}"

    fun bounds(node: AccessibilityNodeInfo) = Rect().also { node.getBoundsInScreen(it) }

    /** Retrouve la liste quand la référence gardée est périmée (vue recréée). */
    fun findContainer(root: AccessibilityNodeInfo?, key: String, minHeight: Int): AccessibilityNodeInfo? {
        root ?: return null
        val queue = ArrayDeque<AccessibilityNodeInfo>().apply { add(root) }
        var seen = 0
        var best: AccessibilityNodeInfo? = null
        while (queue.isNotEmpty() && seen < 700) {
            val n = queue.removeFirst(); seen++
            if (n.isScrollable && bounds(n).height() >= minHeight) {
                if (keyOf(n) == key) return n
                if (best == null || bounds(n).height() > bounds(best).height()) best = n
            }
            for (i in 0 until n.childCount) n.getChild(i)?.let { queue.add(it) }
        }
        // Même liste, autre identifiant de fenêtre : on accepte la plus grande liste de même classe et même id.
        val tail = key.substringAfter('|')
        return best?.takeIf { keyOf(it).substringAfter('|') == tail }
    }

    fun children(container: AccessibilityNodeInfo): List<Pair<AccessibilityNodeInfo, Rect>> =
        (0 until minOf(container.childCount, 50)).mapNotNull { i ->
            container.getChild(i)?.let { c -> c to bounds(c) }
        }.filter { !it.second.isEmpty }.sortedBy { it.second.top }

    /** Remonte depuis le nœud touché jusqu'à l'enfant direct de la liste. */
    fun itemAncestor(node: AccessibilityNodeInfo, container: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        var cur = node
        repeat(25) {
            val p = cur.parent ?: return null
            if (p == container) return cur
            cur = p
        }
        return null
    }

    /** Valeur d'une barre de progression (vocal) dans l'élément : un nombre seulement. */
    fun progressOf(item: AccessibilityNodeInfo): Float? {
        val stack = ArrayDeque<Pair<AccessibilityNodeInfo, Int>>().apply { add(item to 0) }
        var seen = 0
        while (stack.isNotEmpty() && seen < 80) {
            val (n, depth) = stack.removeLast(); seen++
            n.rangeInfo?.let { return it.current }
            if (depth < 8) for (i in 0 until n.childCount) n.getChild(i)?.let { stack.add(it to depth + 1) }
        }
        return null
    }

    /** Éléments visibles avec leur index d'adaptateur (fourni par la liste, sinon déduit de l'ordre). */
    fun visibleItems(container: AccessibilityNodeInfo, sample: ScrollSample?, bottom: Edge, withProgress: Boolean): List<Pair<AccessibilityNodeInfo, VisibleItem>> {
        val kids = children(container)
        val reversed = bottom == Edge.LOW
        return kids.mapIndexedNotNull { pos, (node, r) ->
            val idx = node.collectionItemInfo?.rowIndex?.takeIf { it >= 0 }
                ?: if (sample != null && sample.mode == Mode.INDEX) (if (reversed) sample.toIndex - pos else sample.fromIndex + pos) else null
            idx?.let { node to VisibleItem(it, r.top, r.bottom, if (withProgress) progressOf(node) else null) }
        }
    }

    fun indexOf(item: AccessibilityNodeInfo, container: AccessibilityNodeInfo, sample: ScrollSample?, bottom: Edge): Int? {
        item.collectionItemInfo?.rowIndex?.takeIf { it >= 0 }?.let { return it }
        val r = bounds(item)
        return visibleItems(container, sample, bottom, false).firstOrNull { (n, v) -> v.top == r.top && v.bottom == r.bottom && n == item }?.second?.index
            ?: visibleItems(container, sample, bottom, false).firstOrNull { it.second.top == r.top && it.second.bottom == r.bottom }?.second?.index
    }

    /**
     * Position lue directement sur la liste immobile (sans événement) :
     * nombre d'éléments (collectionInfo) et index visibles (collectionItemInfo).
     */
    fun sampleFromNode(container: AccessibilityNodeInfo, key: String, now: Long): ScrollSample? {
        val count = container.collectionInfo?.rowCount ?: return null
        if (count <= 0) return null
        val rows = children(container).mapNotNull { it.first.collectionItemInfo?.rowIndex?.takeIf { r -> r >= 0 } }
        if (rows.isEmpty()) return null
        return ScrollSample(now, key, rows.min(), rows.max(), count, viewportPx = bounds(container).height())
    }
}
