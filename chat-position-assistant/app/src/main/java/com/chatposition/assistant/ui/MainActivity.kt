package com.chatposition.assistant.ui

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import com.chatposition.assistant.R
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Prefs
import com.chatposition.assistant.service.ChatPositionService
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private const val VERSION = "1.0.0"
private val Navy = Color(0xFF1E293B)
private val Yellow = Color(0xFFFACC15)
private val Green = Color(0xFF22C55E)
private val Gray = Color(0xFF94A3B8)
private val Amber = Color(0xFFF59E0B)
private val Red = Color(0xFFEF4444)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = Prefs(this)
        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = Navy, onPrimary = Color.White, secondary = Yellow,
                    surface = Color(0xFFF8FAFC), background = Color(0xFFF1F5F9),
                    surfaceVariant = Color.White,
                )
            ) {
                Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) { Dashboard(prefs) }
            }
        }
    }
}

internal fun isServiceEnabled(ctx: Context): Boolean {
    val expected = ComponentName(ctx, ChatPositionService::class.java)
    val list = Settings.Secure.getString(ctx.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: return false
    return list.split(':').any { ComponentName.unflattenFromString(it) == expected }
}

private enum class Light(val color: Color) { GREEN(Green), GRAY(Gray), YELLOW(Amber), RED(Red) }

@Composable
private fun Dashboard(prefs: Prefs) {
    val ctx = LocalContext.current
    var enabled by remember { mutableStateOf(isServiceEnabled(ctx)) }
    var resumedAt by remember { mutableStateOf(System.currentTimeMillis()) }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) { enabled = isServiceEnabled(ctx); resumedAt = System.currentTimeMillis() }
    // Vérification légère toutes les 2 s tant que l'écran est ouvert.
    LaunchedEffect(Unit) { while (true) { delay(2_000); enabled = isServiceEnabled(ctx) } }

    var monitoring by remember { mutableStateOf(prefs.monitoring) }
    var auto by remember { mutableStateOf(prefs.autoReturn) }
    var voice by remember { mutableStateOf(prefs.voiceProtection) }
    var chatOnly by remember { mutableStateOf(prefs.chatOnly) }
    var dot by remember { mutableStateOf(prefs.showDot) }
    var glow by remember { mutableStateOf(prefs.highlight) }
    var high by remember { mutableStateOf(prefs.highSensitivity) }
    var emergency by remember { mutableStateOf(prefs.emergencyButton) }
    var verbose by remember { mutableStateOf(prefs.verboseLog) }
    var showLog by remember { mutableStateOf(false) }
    val st by AppState.status.collectAsState()
    val log by AppState.log.collectAsState()
    val time = remember { SimpleDateFormat("HH:mm:ss", Locale.ROOT) }

    val notConnected = enabled && !st.serviceConnected && System.currentTimeMillis() - resumedAt > 3_000
    val (light, title, subtitle) = when {
        !enabled -> Triple(Light.RED, "خدمة الوصول طافية", "شعّلها من «إعدادات الوصول» باش يخدم التطبيق.")
        notConnected -> Triple(Light.RED, "الخدمة مفعّلة بصح ما راهيش خدامة", "طفّيها وعاود شعّلها في إعدادات الوصول.")
        !monitoring -> Triple(Light.GRAY, "المراقبة طافية", "شعّل «المراقبة التلقائية» تحت.")
        st.restoring -> Triple(Light.YELLOW, "راني نرجّعك لبلاصتك…", "الرجوع راهو يخدم دركا.")
        st.inChat -> Triple(Light.GREEN, "نشط داخل المحادثة", "يراقب ويرجّعك وحدو إذا Snapchat هبّطك.")
        st.snapchatForeground -> Triple(Light.GRAY, "Snapchat محلول، بصح ماشي في محادثة", "يتشعل وحدو كي تحل محادثة.")
        else -> Triple(Light.GRAY, "في الانتظار", "حل محادثة في Snapchat.")
    }

    LazyColumn(
        Modifier.fillMaxSize().safeDrawingPadding().padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(Modifier.padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Image(painterResource(R.drawable.ic_launcher), null, Modifier.size(52.dp).clip(RoundedCornerShape(12.dp)))
                Spacer(Modifier.size(12.dp))
                Column {
                    Text("Chat Position Assistant", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Navy)
                    Text("النسخة $VERSION — يرجّعك لبلاصتك في محادثات Snapchat", fontSize = 12.sp, color = Color(0xFF64748B))
                }
            }
        }

        // ---------- Statut ----------
        item {
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(18.dp).clip(CircleShape).background(light.color))
                        Spacer(Modifier.size(10.dp))
                        Column {
                            Text(title, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                            Text(subtitle, fontSize = 12.sp, color = Color(0xFF475569))
                        }
                    }
                    HorizontalDivider()
                    StatusRow("خدمة الوصول", when { !enabled -> "طافية" to Red; st.serviceConnected -> "خدامة" to Green; else -> "تستنى Android" to Amber })
                    StatusRow("Snapchat", if (st.snapchatForeground) "محلول" to Green else
                        (if (st.lastSnapchatSeen == 0L) "ما تشافش" else "آخر مرة ${time.format(Date(st.lastSnapchatSeen))}") to Gray)
                    StatusRow("المحادثة", if (st.inChat) "تحت المراقبة" to Green else "لا" to Gray)
                    StatusRow("الرجوع التلقائي", if (auto) "ON" to Green else "OFF" to Gray)
                    StatusRow("حماية الفوكال", if (voice) "ON" to Green else "OFF" to Gray)
                    StatusRow("وين كنت", st.lastFocus to Navy)
                    StatusRow("نوع القياس", st.lastMode.name to if (st.lastMode.name == "NONE") Gray else Navy)
                    st.lastError?.let { Text("⚠ آخر خطأ داخلي (الخدمة كملت تخدم): $it", fontSize = 11.sp, color = Amber) }
                    if (st.disconnections > 0) Text("الخدمة تقطعت ${st.disconnections} مرة منذ ما تحل التطبيق.", fontSize = 11.sp, color = Color(0xFF64748B))
                }
            }
        }

        // ---------- Statistiques ----------
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatTile("هبوط مكشوف", st.jumps, Navy, Modifier.weight(1f))
                StatTile("رجوع ناجح", st.ok, Green, Modifier.weight(1f))
                StatTile("رجوع فاشل", st.failed, Red, Modifier.weight(1f))
            }
            TextButton(onClick = { prefs.resetStats(); AppState.update { it.copy(jumps = 0, ok = 0, failed = 0) } }) {
                Text("صفّر الأرقام", fontSize = 12.sp)
            }
        }

        // ---------- Mise en route ----------
        item {
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("التشغيل والبطارية", fontWeight = FontWeight.Bold)
                    if (!enabled || notConnected) Text(
                        "1) «إعدادات الوصول» ← Installed apps ← Chat Position Assistant ← شعّل.\n" +
                            "2) إذا قالك Restricted setting: «معلومات التطبيق» ← ⋮ ← Allow restricted settings، وعاود 1.",
                        fontSize = 13.sp,
                    )
                    Text(
                        "Samsung: في «معلومات التطبيق» ← Battery اختار Unrestricted، وما تخليش التطبيق في «Sleeping apps». " +
                            "هذا ينقّص خطر إن One UI يحبس الخدمة. ما نقدرش نضمن 100٪: Android يقدر يطفّي خدمة الوصول وحدو.",
                        fontSize = 12.sp, color = Color(0xFF475569),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { ctx.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }) {
                            Text("إعدادات الوصول")
                        }
                        OutlinedButton(onClick = {
                            ctx.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + ctx.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        }) { Text("معلومات التطبيق") }
                    }
                }
            }
        }

        // ---------- Réglages ----------
        item {
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                    Text("الإعدادات", fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 8.dp))
                    SwitchRow("1. المراقبة التلقائية", "طفّيها باش توقف كلش بلا ما تطفي الخدمة.", monitoring) { monitoring = it; prefs.monitoring = it }
                    HorizontalDivider()
                    SwitchRow("2. الرجوع التلقائي", "يرجّعك وحدو بلا ما تضغط. الشاشة تهبط ثم تطلع.", auto) { auto = it; prefs.autoReturn = it }
                    HorizontalDivider()
                    SwitchRow("3. حماية الفوكال", "الفوكال اللي تسمع فيه ولا اللي ضغطت عليه يجي قبل كلش. ما يمسّش الـ play.", voice) { voice = it; prefs.voiceProtection = it }
                    HorizontalDivider()
                    SwitchRow("4. غير في المحادثة", "برّا المحادثة (كاميرا، ستوري، قائمة الأصحاب…) ما يدير والو.", chatOnly) { chatOnly = it; prefs.chatOnly = it }
                    HorizontalDivider()
                    SwitchRow("5. النقطة الخضراء", "تبان غير وقت اللي يكون نشط في محادثة.", dot) { dot = it; prefs.showDot = it }
                    HorizontalDivider()
                    SwitchRow("6. ضوّي وين كنت", "يشعل ويطفى مرتين على الفوكال ولا الميساج.", glow) { glow = it; prefs.highlight = it }
                    HorizontalDivider()
                    Column(Modifier.padding(vertical = 8.dp)) {
                        Text("7. الحساسية", fontWeight = FontWeight.Bold)
                        Text("عادية: لازم رسالة جات ولا تبعثت. عالية: حتى بلا رسالة (إنذارات غالطة أكثر).", fontSize = 12.sp)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(selected = !high, onClick = { high = false; prefs.highSensitivity = false }, label = { Text("عادية") })
                            FilterChip(selected = high, onClick = { high = true; prefs.highSensitivity = true }, label = { Text("عالية") })
                        }
                    }
                    HorizontalDivider()
                    SwitchRow("8. زر الطوارئ «↩ Back»", "إذا الرجوع التلقائي فشل ولا تحبس (أكثر من 3 مرات في 30 ثانية)، يبان زر تضغط عليه.", emergency) { emergency = it; prefs.emergencyButton = it }
                    HorizontalDivider()
                    SwitchRow("9. سجل مفصّل", "يسجّل كل scroll. يفيد كي تبعثلي السجل.", verbose) { verbose = it; prefs.verboseLog = it }
                }
            }
        }

        // ---------- Tests réels ----------
        item {
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("الاختبار على Snapchat", fontWeight = FontWeight.Bold)
                    Text("قبل كل اختبار اضغط على الحرف تاعو، روح لـ Snapchat ودير الحالة، ارجع. في اللخر «شارك السجل».", fontSize = 12.sp)
                    val tests = listOf(
                        "A قديم + نستقبل", "B قديم + نبعث", "C فوكال + نستقبل", "D فوكال + نبعث", "E scroll عادي",
                        "F في اللخر + نستقبل", "G كاميرا/ستوري", "H نخرج من Snapchat", "I نبدّل المحادثة", "J نطفي الخدمة",
                    )
                    tests.chunked(2).forEach { row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            row.forEach { t -> OutlinedButton(onClick = { AppState.add("MARK test $t") }, modifier = Modifier.weight(1f)) { Text(t, fontSize = 11.sp) } }
                        }
                    }
                }
            }
        }

        // ---------- Diagnostic ----------
        item {
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("التشخيص", fontWeight = FontWeight.Bold)
                    Text("السجل يبقى في التيليفون، في الذاكرة برك. ما فيهش نص الرسائل ولا الصوت ولا الأسماء.", fontSize = 12.sp)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Button(onClick = {
                            val text = buildString {
                                appendLine("Chat Position Assistant $VERSION — journal (sans contenu de messages)")
                                appendLine("Android ${android.os.Build.VERSION.RELEASE} / ${android.os.Build.MODEL}")
                                appendLine("enabled=$enabled connected=${st.serviceConnected} monitoring=$monitoring auto=$auto voice=$voice chatOnly=$chatOnly high=$high")
                                appendLine("sauts=${st.jumps} ok=${st.ok} échecs=${st.failed} déconnexions=${st.disconnections}")
                                log.forEach { appendLine(it) }
                            }
                            val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
                            ctx.startActivity(Intent.createChooser(send, "شارك السجل").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        }) { Text("شارك السجل") }
                        OutlinedButton(onClick = { AppState.clear() }) { Text("امسح") }
                        TextButton(onClick = { showLog = !showLog }) { Text(if (showLog) "خبّي" else "${log.size} سطر") }
                    }
                }
            }
        }
        if (showLog) items(log.takeLast(120).reversed()) { line ->
            Text(line, fontFamily = FontFamily.Monospace, fontSize = 10.sp, lineHeight = 12.sp)
        }
        item { Spacer(Modifier.height(24.dp)) }
    }
}

@Composable
private fun StatusRow(label: String, value: Pair<String, Color>) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Text(label, fontSize = 13.sp, color = Color(0xFF475569), modifier = Modifier.weight(1f))
        Box(Modifier.size(8.dp).clip(CircleShape).background(value.second))
        Spacer(Modifier.size(6.dp))
        Text(value.first, fontSize = 13.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun StatTile(label: String, value: Int, color: Color, modifier: Modifier) {
    Card(modifier, colors = CardDefaults.cardColors(containerColor = Color.White)) {
        Column(Modifier.fillMaxWidth().padding(vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text("$value", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = color)
            Text(label, fontSize = 11.sp, color = Color(0xFF475569))
        }
    }
}

@Composable
private fun SwitchRow(title: String, sub: String, value: Boolean, onChange: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, fontWeight = FontWeight.Bold)
            Text(sub, fontSize = 12.sp, color = Color(0xFF475569))
        }
        Spacer(Modifier.size(8.dp))
        Switch(checked = value, onCheckedChange = onChange)
    }
}
