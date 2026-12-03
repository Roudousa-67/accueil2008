package dz.flash.sor3a;

import android.content.Context;
import android.content.SharedPreferences;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;

/** Bloc de réglage d'un motif : nombre de flashs, vitesse, pause entre salves, répétitions, essai. */
final class ProfileEditor {
    private final Context ctx;
    private final SharedPreferences sp;
    private final String pre;
    private final boolean call;
    private final Profile p;
    final LinearLayout box;

    private final TextView countVal, onVal, offVal, pauseVal, repVal, summary;
    private final SeekBar countBar, onBar, offBar, pauseBar;
    private final Button testBtn;
    private boolean testing;

    /** Éditeur toujours visible les uns après les autres : un seul essai à la fois. */
    private static ProfileEditor current;

    ProfileEditor(LinearLayout parent, String pre, Profile initial, boolean call) {
        ctx = parent.getContext();
        sp = Prefs.get(ctx);
        this.pre = pre;
        this.call = call;
        this.p = initial.copy();
        box = Ui.card(parent);

        Ui.label(box, "السرعة الجاهزة:");
        LinearLayout r = Ui.row(box);
        Ui.chip(r, "بطيء", v -> speed(600, 600));
        Ui.chip(r, "متوسط", v -> speed(250, 250));
        Ui.chip(r, "سريع", v -> speed(100, 100));
        Ui.chip(r, "سريع بزاف", v -> speed(40, 50));

        countVal = Ui.label(box, "");
        countBar = Ui.seek(box, Profile.MAX_COUNT - 1, p.count - 1, v -> { p.count = v + 1; changed(); });
        LinearLayout r2 = Ui.row(box);
        for (int n = 1; n <= 5; n++) { final int k = n; Ui.chip(r2, String.valueOf(n), v -> { p.count = k; countBar.setProgress(k - 1); changed(); }); }

        onVal = Ui.label(box, "");
        onBar = Ui.seek(box, Profile.MAX_MS - Profile.MIN_MS, p.on - Profile.MIN_MS, v -> { p.on = v + Profile.MIN_MS; changed(); });
        offVal = Ui.label(box, "");
        offBar = Ui.seek(box, Profile.MAX_MS - Profile.MIN_MS, p.off - Profile.MIN_MS, v -> { p.off = v + Profile.MIN_MS; changed(); });
        pauseVal = Ui.label(box, "");
        pauseBar = Ui.seek(box, Profile.MAX_PAUSE / 50, p.pause / 50, v -> { p.pause = v * 50; changed(); });
        if (call) {
            repVal = Ui.small(box, "في الاتصال: الدفعات تتعاود حتى ترد ولا تقطع (دقيقة max).");
        } else {
            repVal = Ui.label(box, "");
            Ui.seek(box, Profile.MAX_REPEATS - 1, p.repeats - 1, v -> { p.repeats = v + 1; changed(); });
        }
        summary = Ui.small(box, "");
        testBtn = Ui.button(box, "", v -> toggleTest());
        refresh();
    }

    private void speed(int on, int off) {
        p.on = on; p.off = off;
        onBar.setProgress(on - Profile.MIN_MS);
        offBar.setProgress(off - Profile.MIN_MS);
        changed();
    }

    private void changed() {
        p.savePattern(sp, pre);
        refresh();
        if (testing) play();
    }

    private void refresh() {
        countVal.setText("عدد الومضات في كل دفعة: " + p.count);
        onVal.setText("مدة الضوء: " + p.on + " ms");
        offVal.setText("مدة الإطفاء بين الومضات: " + p.off + " ms");
        pauseVal.setText("الراحة بين دفعة ودفعة: " + p.pause + " ms");
        if (!call) repVal.setText("قداه من دفعة في كل ميساج: " + p.repeats);
        double perSec = 1000.0 / (p.on + p.off);
        long burst = (long) p.count * p.on + (long) (p.count - 1) * p.off;
        String s = String.format(Locale.ROOT, "%.1f ومضة في الثانية · الدفعة تدوم %.1f ث", perSec, burst / 1000.0);
        if (!call) {
            long total = burst * p.repeats + (long) Math.max(p.off, p.pause) * (p.repeats - 1);
            s += String.format(Locale.ROOT, " · المجموع %d ومضة في %.1f ث", p.count * p.repeats, total / 1000.0);
        }
        summary.setText(s);
        testBtn.setText(testing ? "■ حبس التجربة" : "▶ جرّب هاد النمط");
    }

    private void toggleTest() {
        Flasher f = Flasher.get(ctx);
        if (!f.hasFlash()) { Toast.makeText(ctx, "ما لقيتش فلاش في هاد التيليفون", Toast.LENGTH_LONG).show(); return; }
        if (testing) { f.stop(); return; }
        if (current != null && current != this && current.testing) f.stop();
        play();
    }

    private void play() {
        current = this;
        Flasher.get(ctx).play(p, call, true, this::onTestDone); // arrête d'abord l'essai précédent
        testing = true;
        refresh();
    }

    private void onTestDone() {
        testing = false;
        refresh();
    }

    static void stopTests(Context c) {
        if (current != null && current.testing) Flasher.get(c).stop();
    }
}
