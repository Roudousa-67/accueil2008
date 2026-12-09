package com.chatposition.assistant.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

/** Cas ajoutés en 0.2.0 : vocal en écoute, repère « où j'étais », historique. */
class FocusAndVoiceTest {

    private val key = "1|RecyclerView|chat"
    private var t = 0L
    private fun idx(from: Int, n: Int, dt: Long = 40) = ScrollSample(t.also { t += dt }, key, from, from + 7, n)
    private fun pause(ms: Long = 1500) { t += ms }

    @Test fun message_recu_pendant_un_vocal_puis_saut_plus_tard() {
        // Je suis en haut et j'écoute un vocal. Le message arrive (la liste grandit
        // sans bouger), et Snapchat ne me descend qu'une seconde et demie plus tard.
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause(); d.onSample(idx(40, 100)); pause()
        d.onSample(idx(40, 101)); pause()
        var j: Jump? = null
        listOf(55, 75, 93).forEach { j = j ?: d.onSample(idx(it, 101, dt = 16)) }
        assertNotNull(j)
        assertEquals(40, j!!.reading.coord)
    }

    @Test fun chargement_de_l_historique_n_est_pas_un_message() {
        // En haut, Snapchat charge 30 vieux messages ; puis je redescends vite moi-même.
        val d = JumpDetector()
        d.onSample(idx(92, 100)); pause(); d.onSample(idx(0, 100)); pause()
        d.onSample(idx(30, 130)); pause()
        var j: Jump? = null
        listOf(60, 90, 122).forEach { j = j ?: d.onSample(idx(it, 130, dt = 16)) }
        assertNull(j)
    }

    @Test fun vocal_en_lecture_repere() {
        val f = FocusTracker()
        val items1 = listOf(VisibleItem(40, 0, 300, null), VisibleItem(41, 300, 500, 0.10f), VisibleItem(42, 500, 900, null))
        val items2 = listOf(VisibleItem(40, 0, 300, null), VisibleItem(41, 300, 500, 0.25f), VisibleItem(42, 500, 900, null))
        f.onSnapshot(items1, 700, 100, key, 1000)
        f.onSnapshot(items2, 700, 100, key, 2000)
        val best = f.best(key, 2500)!!
        assertEquals(FocusKind.PLAYING, best.kind)
        assertEquals(41, best.index)
    }

    @Test fun message_touche_prioritaire_sur_le_centre_puis_oublie_hors_ecran() {
        val f = FocusTracker()
        val items = listOf(VisibleItem(40, 0, 300, null), VisibleItem(41, 300, 600, null), VisibleItem(42, 600, 900, null))
        f.onSnapshot(items, 450, 100, key, 1000)
        assertEquals(FocusKind.CENTER, f.best(key, 1500)!!.kind)
        assertEquals(41, f.best(key, 1500)!!.index)
        f.onTapped(42, 100, key, 1600)
        assertEquals(42, f.best(key, 2000)!!.index)
        assertEquals(FocusKind.TAPPED, f.best(key, 2000)!!.kind)
        // Je suis monté plus haut : le message touché n'est plus à l'écran.
        f.onSnapshot(listOf(VisibleItem(10, 0, 450, null), VisibleItem(11, 450, 900, null)), 450, 100, key, 3000)
        assertEquals(FocusKind.CENTER, f.best(key, 3500)!!.kind)
    }

    @Test fun repere_pris_avant_le_saut_seulement() {
        val f = FocusTracker()
        f.onTapped(42, 100, key, 5000)
        assertNull(f.best(key, 4000))
    }

    @Test fun index_du_repere_liste_inversee() {
        val focus = Focus(40, 100, FocusKind.PLAYING, 0, key)
        assertEquals(40, FocusTracker.currentIndex(focus, 102, Edge.HIGH))
        assertEquals(42, FocusTracker.currentIndex(focus, 102, Edge.LOW))
    }
}
