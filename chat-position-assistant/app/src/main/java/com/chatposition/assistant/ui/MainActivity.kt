package com.chatposition.assistant.ui

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Prefs
import com.chatposition.assistant.service.ChatPositionService
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = Prefs(this)
        setContent {
            MaterialTheme {
                Surface(Modifier.fillMaxSize()) { Screen(prefs) }
            }
        }
    }
}

private fun isServiceEnabled(ctx: Context): Boolean {
    val expected = ComponentName(ctx, ChatPositionService::class.java)
    val list = Settings.Secure.getString(ctx.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: return false
    return list.split(':').any { ComponentName.unflattenFromString(it) == expected }
}

@Composable
private fun Screen(prefs: Prefs) {
    val ctx = androidx.compose.ui.platform.LocalContext.current
    var enabled by remember { mutableStateOf(isServiceEnabled(ctx)) }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) { enabled = isServiceEnabled(ctx) }
    var monitoring by remember { mutableStateOf(prefs.monitoring) }
    var auto by remember { mutableStateOf(prefs.autoReturn) }
    var high by remember { mutableStateOf(prefs.highSensitivity) }
    var chatOnly by remember { mutableStateOf(prefs.chatOnly) }
    var dot by remember { mutableStateOf(prefs.showDot) }
    var glow by remember { mutableStateOf(prefs.highlight) }
    val status by AppState.status.collectAsState()
    val log by AppState.log.collectAsState()
    val time = SimpleDateFormat("HH:mm:ss", Locale.ROOT)

    LazyColumn(
        Modifier.fillMaxSize().safeDrawingPadding().padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Spacer(Modifier.padding(4.dp))
            Text("Chat Position Assistant", fontSize = 22.sp, fontWeight = FontWeight.Bold)
            Text(
                "ما يمنعش Snapchat يهبط لتحت. يكشف الهبوط ويرجّعك لبلاصتك القديمة (بالزر ولا وحدو).",
                fontSize = 13.sp,
            )
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        if (enabled) "✓ الخدمة مفعّلة في إعدادات الوصول" else "✗ الخدمة ماشي مفعّلة",
                        fontWeight = FontWeight.Bold,
                    )
                    if (!enabled) {
                        Text(
                            "1) افتح إعدادات الوصول وفعّل Chat Position Assistant.\n" +
                                "2) إذا قالك «الإعداد مقيد»: ارجع هنا، افتح «معلومات التطبيق» ← ⋮ ← «السماح بالإعدادات المقيدة»، ومن بعد عاود الخطوة 1.",
                            fontSize = 13.sp,
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = {
                            ctx.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        }) { Text("إعدادات الوصول") }
                        OutlinedButton(onClick = {
                            ctx.startActivity(
                                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + ctx.packageName))
                                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            )
                        }) { Text("معلومات التطبيق") }
                    }
                }
            }
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp)) {
                    SwitchRow("تشغيل المراقبة", "إيقاف = الخدمة تبقى في الإعدادات بصح ما تدير والو.", monitoring) {
                        monitoring = it; prefs.monitoring = it
                    }
                    HorizontalDivider()
                    SwitchRow(
                        "غير في الشات",
                        "يخدم غير كي تكون محادثة محلولة (فيها خانة الكتابة). برّا الشات ولا برّا Snapchat ما يدير والو.",
                        chatOnly,
                    ) { chatOnly = it; prefs.chatOnly = it }
                    HorizontalDivider()
                    SwitchRow(
                        "النقطة الخضراء",
                        "نقطة صغيرة فوق على اليمين تبان غير كي يكون خدام في الشات.",
                        dot,
                    ) { dot = it; prefs.showDot = it }
                    HorizontalDivider()
                    SwitchRow(
                        "ضوّي وين كنت",
                        "كي يرجّعك، يشعل ويطفى مرتين على الفوكال ولا الميساج اللي كنت فيه.",
                        glow,
                    ) { glow = it; prefs.highlight = it }
                    HorizontalDivider()
                    SwitchRow(
                        "رجوع تلقائي",
                        "كي تهبط المحادثة، يرجّعك وحدو بلا ما تضغط. غادي تشوف الهبوط ثم الطلوع.",
                        auto,
                    ) { auto = it; prefs.autoReturn = it }
                    HorizontalDivider()
                    SwitchRow(
                        "حساسية عالية",
                        "يكشف الهبوط حتى بلا رسالة جديدة (مثلاً الرسائل الصوتية). إنذارات غالطة أكثر.",
                        high,
                    ) { high = it; prefs.highSensitivity = it }
                }
            }
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("الحالة", fontWeight = FontWeight.Bold)
                    Text("الخدمة متصلة: " + if (status.serviceConnected) "نعم" else "لا")
                    Text("راك في شات دركا: " + if (status.inChat) "نعم" else "لا")
                    Text("وين كنت (آخر repère): ${status.lastFocus}  — PLAYING = فوكال يخدم، TAPPED = ضغطت عليه، CENTER = وسط الشاشة")
                    Text(
                        "آخر مرة شفت Snapchat: " +
                            if (status.lastSnapchatSeen == 0L) "—" else time.format(Date(status.lastSnapchatSeen))
                    )
                    Text("نوع القياس: ${status.lastMode} (INDEX أو SCROLL = يخدم، NONE = Snapchat ما يعطيش الموضع)")
                    Text("هبوط مكشوف: ${status.jumpsDetected} — رجوع ناجح: ${status.restoresOk} — فاشل: ${status.restoresFailed}")
                }
            }
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("اختبار (المرحلة 3)", fontWeight = FontWeight.Bold)
                    Text(
                        "قبل كل حالة اضغط على رقمها، روح لـ Snapchat دير الحالة، ارجع هنا. في اللخر «شارك السجل» وابعثهولي.",
                        fontSize = 13.sp,
                    )
                    val cases = listOf(
                        "1 أعلى المحادثة + نستقبل",
                        "2 الوسط + نستقبل",
                        "3 الوسط + نبعث",
                        "4 رسالة صوتية",
                        "5 رسائل قديمة + رسائل تجي",
                    )
                    cases.chunked(2).forEach { row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            row.forEach { c ->
                                OutlinedButton(onClick = { AppState.add("MARK cas $c") }) { Text(c, fontSize = 12.sp) }
                            }
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Button(onClick = {
                            val text = buildString {
                                appendLine("Chat Position Assistant 0.2.0 — journal (sans contenu de messages)")
                                appendLine("Android ${android.os.Build.VERSION.RELEASE} / ${android.os.Build.MODEL}")
                                appendLine("monitoring=$monitoring auto=$auto high=$high chatOnly=$chatOnly dot=$dot glow=$glow")
                                log.forEach { appendLine(it) }
                            }
                            val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
                            ctx.startActivity(Intent.createChooser(send, "شارك السجل").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        }) { Text("شارك السجل") }
                        OutlinedButton(onClick = { AppState.clear() }) { Text("امسح") }
                        Spacer(Modifier.width(4.dp))
                        Text("${log.size} سطر", fontSize = 12.sp)
                    }
                }
            }
        }

        items(log.takeLast(150).reversed()) { line ->
            Text(line, fontFamily = FontFamily.Monospace, fontSize = 10.sp, lineHeight = 12.sp)
        }
        item { Spacer(Modifier.padding(16.dp)) }
    }
}

@Composable
private fun SwitchRow(title: String, sub: String, value: Boolean, onChange: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, fontWeight = FontWeight.Bold)
            Text(sub, fontSize = 12.sp)
        }
        Switch(checked = value, onCheckedChange = onChange)
    }
}
