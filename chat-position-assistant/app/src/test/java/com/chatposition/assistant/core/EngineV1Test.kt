package com.chatposition.assistant.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Moteur 1.0 : tests de simulation d'événements (pas Snapchat réel).
 * Lettres = tests du plan (A…J) quand ils sont simulables.
 */
class EngineV1Test {

    private val key = "1|RecyclerView|chat"
    private var t = 0L
    private fun idx(from: Int, n: Int, dt: Long = 40, k: String = key) = ScrollSample(t.also { t += dt }, k, from, from + 7, n)
    private fun pause(ms: Long = 1500) { t += ms }

    /** Saut de Snapchat : 3 événements rapides jusqu'en bas. */
    private fun snapJump(d: JumpDetector, from: Int, n: Int): Jump? {
        var j: Jump? = null
        val last = n - 8
        listOf(from + (last - from) / 2, last - 2, last).forEach { j = j ?: d.onSample(idx(it, n, dt = 16)) }
        return j
    }

    @Test fun B_envoi_sans_croissance_visible_detecte() {
        // J'envoie : Snapchat descend avant que la liste annonce le nouvel élément.
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause(); d.onSample(idx(30, 100)); pause()
        d.onSendTap(t)
        val j = snapJump(d, 30, 100)
        assertNotNull(j)
        assertTrue(j!!.signals.contains("envoi"))
    }

    @Test fun E_scroll_manuel_lent_vers_le_bas_pas_combattu() {
        // Un message est arrivé il y a 3 s, puis je redescends moi-même doucement.
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause(); d.onSample(idx(30, 100)); pause()
        d.onSample(idx(30, 101)); pause(3000)
        var j: Jump? = null
        for (i in 31..93) j = j ?: d.onSample(idx(i, 101, dt = 30))   // ~1,9 s de geste
        assertNull(j)
    }

    @Test fun F_deja_en_bas_message_recu_rien() {
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause()
        assertNull(d.onSample(idx(93, 101)))
    }

    @Test fun bord_haut_pas_confondu_avec_le_bas() {
        // Bas appris = HIGH ; arriver en haut (index 0) n'est jamais un saut à annuler.
        val d = JumpDetector().apply { knownBottom = Edge.HIGH }
        d.onSample(idx(50, 100)); pause()
        var j: Jump? = null
        listOf(30, 10, 0).forEach { j = j ?: d.onSample(idx(it, 101, dt = 16)) }
        assertNull(j)
    }

    @Test fun point_de_depart_sans_evenement_apres_ouverture() {
        // J'ouvre la conversation, je suis déjà remonté (aucun événement de défilement
        // vu) : le relevé direct de la liste sert de point de départ.
        val d = JumpDetector()
        d.seed(idx(35, 100))
        pause()
        val j = snapJump(d, 35, 101)
        assertNotNull(j)
        assertEquals(35, j!!.reading.coord)
    }

    @Test fun I_changement_de_conversation() {
        val d = JumpDetector()
        val f = FocusTracker()
        d.onSample(idx(92, 100)); pause(); d.onSample(idx(30, 100))
        f.onTapped(33, 100, key, t)
        // Le service remet tout à zéro en quittant la conversation.
        d.reset(); f.reset()
        val other = "1|RecyclerView|chat"
        pause(); d.onSample(idx(10, 40, k = other))
        assertNull(f.best(other, t + 10_000))
    }

    @Test fun anti_boucle() {
        val r = RecoveryController(max = 3, windowMs = 30_000)
        repeat(3) { assertTrue(r.allowAuto(1000L * it)); r.record(1000L * it) }
        assertFalse(r.allowAuto(5_000))
        assertTrue(r.allowAuto(40_000))
    }

    @Test fun historique_charge_decale_le_repere() {
        val f = FocusTracker()
        f.onTapped(5, 100, key, 0, isVoice = true)
        f.shift(key, 30)   // 30 vieux messages chargés au-dessus
        val b = f.best(key, 10)!!
        assertEquals(35, b.index)
        assertEquals(FocusKind.VOICE_TAPPED, b.kind)
        assertEquals(35, FocusTracker.currentIndex(b, 131, Edge.LOW) - 1)   // 1 message reçu depuis, liste inversée
    }

    @Test fun C_vocal_en_lecture_prioritaire_sur_message_touche() {
        val f = FocusTracker()
        f.onTapped(40, 100, key, 1000)
        f.onSnapshot(listOf(VisibleItem(40, 0, 200, null), VisibleItem(41, 200, 400, 0.1f)), 300, 100, key, 2000)
        f.onSnapshot(listOf(VisibleItem(40, 0, 200, null), VisibleItem(41, 200, 400, 0.3f)), 300, 100, key, 3000)
        assertEquals(FocusKind.PLAYING, f.best(key, 3500)!!.kind)
        // Le vocal s'est arrêté depuis longtemps : le dernier appui reprend la main.
        f.onTapped(40, 100, key, 4000)
        assertEquals(FocusKind.TAPPED, f.best(key, 9000)!!.kind)
    }

    @Test fun protection_vocal_desactivee() {
        val f = FocusTracker()
        f.onSnapshot(listOf(VisibleItem(41, 200, 400, 0.1f)), 300, 100, key, 1000)
        f.onSnapshot(listOf(VisibleItem(41, 200, 400, 0.3f)), 300, 100, key, 2000)
        assertEquals(FocusKind.CENTER, f.best(key, 2500, voiceProtection = false)!!.kind)
    }

    @Test fun rafales_successives_messages_rapides() {
        // Plusieurs messages arrivent coup sur coup : chaque saut est détecté une fois.
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause(); d.onSample(idx(20, 100)); pause()
        assertNotNull(snapJump(d, 20, 101))
        pause(); d.seed(idx(20, 101)); pause()
        assertNotNull(snapJump(d, 20, 102))
        pause(); d.seed(idx(20, 102)); pause()
        assertNotNull(snapJump(d, 20, 103))
    }
}
