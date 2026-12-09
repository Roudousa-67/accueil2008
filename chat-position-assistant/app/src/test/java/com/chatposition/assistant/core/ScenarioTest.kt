package com.chatposition.assistant.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Simulation des 5 cas demandés avec des séquences d'événements plausibles.
 * Ce n'est PAS un test sur Snapchat : ça vérifie la logique, pas ce que
 * Snapchat envoie vraiment. Le vrai test se fait sur le téléphone (journal).
 */
class ScenarioTest {

    private val key = "1|RecyclerView|chat"
    private var t = 0L

    private fun idx(from: Int, n: Int, visible: Int = 8, dt: Long = 40) =
        ScrollSample(t.also { t += dt }, key, from, from + visible - 1, n)

    private fun pause(ms: Long = 2000) { t += ms }

    /** Le doigt remonte lentement de `from` à `to`. */
    private fun userScroll(d: JumpDetector, from: Int, to: Int, n: Int): Jump? {
        var j: Jump? = null
        val step = if (to < from) -1 else 1
        var i = from
        while (i != to) { i += step; j = j ?: d.onSample(idx(i, n)) }
        return j
    }

    /** Snapchat descend tout en bas en quelques événements rapides. */
    private fun autoJump(d: JumpDetector, from: Int, n: Int): Jump? {
        var j: Jump? = null
        val last = n - 8
        var i = from
        while (i < last) { i = minOf(last, i + 15); j = j ?: d.onSample(idx(i, n, dt = 16)) }
        return j
    }

    @Test fun cas1_haut_de_conversation_reception() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); userScroll(d, 92, 0, 100); pause()
        val j = autoJump(d, 0, 101)
        assertNotNull(j); j!!
        assertEquals(0, j.reading.coord)
        assertEquals(Edge.HIGH, j.bottomEdge)
        assertEquals(0, RestorePlanner.target(j.reading, j.landed, j.bottomEdge))
    }

    @Test fun cas2_milieu_reception() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); userScroll(d, 92, 40, 100); pause()
        val j = autoJump(d, 40, 101)!!
        assertEquals(40, RestorePlanner.target(j.reading, j.landed, j.bottomEdge))
    }

    @Test fun cas3_milieu_envoi() {
        // Même signature que la réception : la liste grandit puis descend.
        val d = JumpDetector()
        d.onSample(idx(92, 100)); userScroll(d, 92, 40, 100); pause()
        assertNotNull(autoJump(d, 40, 101))
    }

    @Test fun cas4_vocal_sans_nouveau_message() {
        // Saut sans croissance de la liste : ignoré en mode strict, vu en haute sensibilité.
        val strict = JumpDetector(requireGrowth = true)
        strict.onSample(idx(92, 100)); userScroll(strict, 92, 40, 100); pause()
        assertNull(autoJump(strict, 40, 100))

        val high = JumpDetector(requireGrowth = false)
        high.onSample(idx(92, 100)); userScroll(high, 92, 40, 100); pause()
        assertNotNull(autoJump(high, 40, 100))
    }

    @Test fun cas5_lecture_ancienne_messages_successifs() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); userScroll(d, 92, 30, 100); pause()
        assertNotNull(autoJump(d, 30, 101))
        // Le service a ramené l'utilisateur vers 30, puis un autre message arrive.
        pause(); d.onSample(idx(30, 101)); pause()
        val j2 = autoJump(d, 30, 102)
        assertNotNull(j2)
        assertEquals(30, j2!!.reading.coord)
    }

    @Test fun remonter_puis_saut_dans_la_meme_rafale() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause()
        // L'utilisateur remonte sans s'arrêter, le saut arrive pendant le geste.
        userScroll(d, 92, 50, 100)
        assertNotNull(autoJump(d, 50, 101))
    }

    @Test fun pas_de_fausse_alerte_quand_on_est_deja_en_bas() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause()
        assertNull(d.onSample(idx(93, 101)))
    }

    @Test fun pas_de_fausse_alerte_quand_l_utilisateur_redescend() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); userScroll(d, 92, 20, 100); pause()
        assertNull(userScroll(d, 20, 92, 100))
    }

    @Test fun liste_inversee_index_decales() {
        // Liste inversée : le plus récent est l'index 0, le bas visuel = bord LOW.
        val d = JumpDetector()
        d.onSample(idx(0, 100)); pause()
        d.onSample(idx(40, 100)); pause()
        var j: Jump? = null
        listOf(25, 10, 0).forEach { j = j ?: d.onSample(idx(it, 101, dt = 16)) }
        assertNotNull(j); j!!
        assertEquals(Edge.LOW, j.bottomEdge)
        // Un message est arrivé à l'index 0 : l'ancien 40 est devenu 41.
        assertEquals(41, RestorePlanner.target(j.reading, j.landed, j.bottomEdge))
    }

    @Test fun mode_scroll_pixels() {
        val d = JumpDetector()
        fun px(y: Int, max: Int, dt: Long = 40) = ScrollSample(t.also { t += dt }, key, scrollY = y, maxScrollY = max, viewportPx = 2000)
        d.onSample(px(20000, 20000)); pause()
        d.onSample(px(8000, 20000)); pause()
        var j: Jump? = null
        listOf(12000, 17000, 20300).forEach { j = j ?: d.onSample(px(it, 20300, 16)) }
        assertNotNull(j)
        assertEquals(8000, RestorePlanner.target(j!!.reading, j!!.landed, j!!.bottomEdge))
    }

    // ---- Retour pas à pas sur une liste simulée ----

    /** Liste simulée : une page = 7 éléments ; `inverted` = backward fait descendre. */
    private fun simulateRestore(start: Int, target: Int, n: Int, inverted: Boolean): Pair<StepRestorer.Decision, Int> {
        val r = StepRestorer(target)
        var pos = start
        while (true) {
            val d = r.next(idx(pos, n))
            if (d !is StepRestorer.Decision.Step) return d to pos
            val towardHigh = d.forward != inverted
            pos = (pos + if (towardHigh) 7 else -7).coerceIn(0, n - 8)
        }
    }

    @Test fun retour_liste_normale() {
        val (d, pos) = simulateRestore(start = 93, target = 40, n = 101, inverted = false)
        assertTrue(d is StepRestorer.Decision.Done)
        assertTrue(40 in pos..pos + 7)
    }

    @Test fun retour_sens_inverse_corrige() {
        val (d, pos) = simulateRestore(start = 93, target = 40, n = 101, inverted = true)
        assertTrue("$d", d is StepRestorer.Decision.Done)
        assertTrue(40 in pos..pos + 7)
    }

    @Test fun retour_jusqu_en_haut() {
        val (d, pos) = simulateRestore(start = 93, target = 0, n = 101, inverted = false)
        assertTrue(d is StepRestorer.Decision.Done)
        assertEquals(0, pos)
    }
}
