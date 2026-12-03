package dz.flash.sor3a;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.CompoundButton;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;

/** Petites briques d'interface construites en code (pas de XML). */
final class Ui {
    private Ui() {}

    interface IntCb { void on(int v); }

    static final int YELLOW = Color.rgb(255, 200, 40);

    static int dp(Context c, int v) { return Math.round(v * c.getResources().getDisplayMetrics().density); }

    static LinearLayout column(Context c) {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        return l;
    }

    static TextView text(LinearLayout root, String s, int sp) {
        Context c = root.getContext();
        TextView t = new TextView(c);
        t.setText(s);
        t.setTextSize(sp);
        t.setGravity(Gravity.START);
        t.setTextDirection(View.TEXT_DIRECTION_RTL);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(c, 6);
        root.addView(t, lp);
        return t;
    }

    static TextView title(LinearLayout root, String s) {
        TextView t = text(root, s, 26);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    static TextView section(LinearLayout root, String s) {
        TextView t = text(root, s, 20);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setTextColor(YELLOW);
        ((LinearLayout.LayoutParams) t.getLayoutParams()).topMargin = dp(root.getContext(), 26);
        return t;
    }

    static TextView small(LinearLayout root, String s) {
        TextView t = text(root, s, 14);
        t.setAlpha(0.8f);
        return t;
    }

    static TextView label(LinearLayout root, String s) {
        TextView t = text(root, s, 16);
        ((LinearLayout.LayoutParams) t.getLayoutParams()).topMargin = dp(root.getContext(), 12);
        return t;
    }

    static Button button(LinearLayout root, String s, View.OnClickListener l) {
        Context c = root.getContext();
        Button b = new Button(c);
        b.setText(s);
        b.setAllCaps(false);
        b.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(c, 8);
        root.addView(b, lp);
        return b;
    }

    static CheckBox check(LinearLayout root, String s, boolean checked, CompoundButton.OnCheckedChangeListener l) {
        Context c = root.getContext();
        CheckBox cb = new CheckBox(c);
        cb.setText(s);
        cb.setTextSize(16);
        cb.setChecked(checked);
        cb.setOnCheckedChangeListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(c, 6);
        root.addView(cb, lp);
        return cb;
    }

    static LinearLayout row(LinearLayout root) {
        LinearLayout r = new LinearLayout(root.getContext());
        r.setOrientation(LinearLayout.HORIZONTAL);
        r.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.addView(r, new LinearLayout.LayoutParams(-1, -2));
        return r;
    }

    static Button chip(LinearLayout row, String s, View.OnClickListener l) {
        Context c = row.getContext();
        Button b = new Button(c);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextSize(13);
        b.setPadding(dp(c, 2), 0, dp(c, 2), 0);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(c, 10));
        bg.setColor(Color.rgb(60, 60, 75));
        b.setBackground(bg);
        b.setTextColor(Color.WHITE);
        b.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(c, 46), 1f);
        lp.setMargins(dp(c, 3), dp(c, 8), dp(c, 3), 0);
        row.addView(b, lp);
        return b;
    }

    static SeekBar seek(LinearLayout root, int max, int value, IntCb cb) {
        Context c = root.getContext();
        SeekBar s = new SeekBar(c);
        s.setMax(max);
        s.setProgress(value);
        s.setOnSeekBarChangeListener(new BarListener(cb));
        root.addView(s, new LinearLayout.LayoutParams(-1, dp(c, 44)));
        return s;
    }

    static final class BarListener implements SeekBar.OnSeekBarChangeListener {
        private final IntCb cb;
        BarListener(IntCb cb) { this.cb = cb; }
        @Override public void onProgressChanged(SeekBar bar, int v, boolean fromUser) { if (fromUser) cb.on(v); }
        @Override public void onStartTrackingTouch(SeekBar bar) { }
        @Override public void onStopTrackingTouch(SeekBar bar) { }
    }

    /** Cadre arrondi autour d'un bloc de réglages. */
    static LinearLayout card(LinearLayout root) {
        Context c = root.getContext();
        LinearLayout box = column(c);
        int p = dp(c, 12);
        box.setPadding(p, dp(c, 4), p, p);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(c, 14));
        bg.setColor(Color.argb(40, 255, 255, 255));
        box.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(c, 8);
        root.addView(box, lp);
        return box;
    }
}
