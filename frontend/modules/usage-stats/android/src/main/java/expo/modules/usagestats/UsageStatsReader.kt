package expo.modules.usagestats

import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.os.Build
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * Reads installed launchable apps and foreground usage statistics from Android UsageStatsManager.
 */
internal object UsageStatsReader {
  private const val MILLIS_PER_MINUTE = 60_000.0
  private const val MILLIS_PER_DAY = 86_400_000L
  private const val DEFAULT_MAX_RESULTS = 30

  private data class RankedApp(
    val packageName: String,
    val label: String,
    val averageMinutes: Int,
    val resolveInfo: ResolveInfo
  )

  fun getAppUsageAverages(
    context: Context,
    days: Int,
    maxResults: Int = DEFAULT_MAX_RESULTS
  ): List<Map<String, Any?>> {
    if (!UsageAccessChecker.hasUsageAccess(context)) {
      return emptyList()
    }

    val safeDays = days.coerceIn(1, 30)
    val safeMax = maxResults.coerceIn(1, 50)
    val usageManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
      ?: return emptyList()

    val packageManager = context.packageManager
    val launchableApps = queryLaunchableApps(context, packageManager)
    if (launchableApps.isEmpty()) {
      return emptyList()
    }

    val endTimeMs = System.currentTimeMillis()
    val startTimeMs = endTimeMs - safeDays * MILLIS_PER_DAY
    val rawStats = usageManager.queryUsageStats(
      UsageStatsManager.INTERVAL_DAILY,
      startTimeMs,
      endTimeMs
    ) ?: emptyList()

    val totalForegroundMsByPackage = mutableMapOf<String, Long>()
    for (stat in rawStats) {
      val packageName = stat.packageName ?: continue
      if (stat.lastTimeStamp < startTimeMs) continue
      val foregroundMs = stat.totalTimeInForeground
      if (foregroundMs <= 0L) continue
      totalForegroundMsByPackage[packageName] =
        (totalForegroundMsByPackage[packageName] ?: 0L) + foregroundMs
    }

    val ranked = launchableApps.entries.map { (packageName, resolveInfo) ->
      val totalMs = totalForegroundMsByPackage[packageName] ?: 0L
      val averageMinutes = (totalMs.toDouble() / MILLIS_PER_MINUTE / safeDays).roundToInt()
      val label = resolveInfo.loadLabel(packageManager)
        ?.toString()
        ?.trim()
        .takeUnless { it.isNullOrEmpty() }
        ?: packageName

      RankedApp(
        packageName = packageName,
        label = label,
        averageMinutes = averageMinutes,
        resolveInfo = resolveInfo
      )
    }
      .sortedWith(
        compareByDescending<RankedApp> { it.averageMinutes }
          .thenBy { it.label.lowercase() }
      )
      .take(safeMax)

    val results = ranked.map { entry ->
      val iconUri = try {
        val drawable = entry.resolveInfo.loadIcon(packageManager)
        AppIconEncoder.encodeDrawableToDataUri(drawable)
      } catch (_: Exception) {
        null
      }

      mapOf(
        "packageName" to entry.packageName,
        "label" to entry.label,
        "averageMinutes" to entry.averageMinutes,
        "iconUri" to iconUri
      )
    }

    return results
  }

  fun getTodayUsage(
    context: Context,
    sinceEpochMs: Long
  ): List<Map<String, Any>> {
    if (!UsageAccessChecker.hasUsageAccess(context)) {
      return emptyList()
    }

    val usageManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
      ?: return emptyList()

    val endTimeMs = System.currentTimeMillis()
    val startTimeMs = sinceEpochMs.coerceIn(0L, endTimeMs)
    val usageEvents = usageManager.queryEvents(startTimeMs, endTimeMs) ?: return emptyList()

    val activeStartByPackage = mutableMapOf<String, Long>()
    val totalMsByPackage = mutableMapOf<String, Long>()
    val event = UsageEvents.Event()

    while (usageEvents.hasNextEvent()) {
      usageEvents.getNextEvent(event)
      val packageName = event.packageName ?: continue
      if (packageName == context.packageName) continue

      if (isForegroundEvent(event.eventType)) {
        activeStartByPackage[packageName] = event.timeStamp
      } else if (isBackgroundEvent(event.eventType)) {
        val startedAt = activeStartByPackage.remove(packageName) ?: continue
        val durationMs = max(0L, event.timeStamp - startedAt)
        totalMsByPackage[packageName] = (totalMsByPackage[packageName] ?: 0L) + durationMs
      }
    }

    for ((packageName, startedAt) in activeStartByPackage) {
      val durationMs = max(0L, endTimeMs - startedAt)
      totalMsByPackage[packageName] = (totalMsByPackage[packageName] ?: 0L) + durationMs
    }

    val results = totalMsByPackage.entries
      .map { (packageName, totalMs) ->
        val usedMinutes = (totalMs.toDouble() / MILLIS_PER_MINUTE).roundToInt()
        packageName to usedMinutes
      }
      .filter { (_, usedMinutes) -> usedMinutes > 0 }
      .sortedByDescending { (_, usedMinutes) -> usedMinutes }
      .map { (packageName, usedMinutes) ->
        mapOf(
          "packageName" to packageName,
          "usedMinutes" to usedMinutes
        )
      }

    return results
  }

  private fun queryLaunchableApps(
    context: Context,
    packageManager: PackageManager
  ): Map<String, ResolveInfo> {
    val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    val excludedPackages = resolveHomeLauncherPackages(packageManager) + context.packageName
    val resolved = queryIntentActivitiesCompat(packageManager, launcherIntent)

    val appsByPackage = LinkedHashMap<String, ResolveInfo>()
    for (info in resolved) {
      val packageName = info.activityInfo?.packageName ?: continue
      if (packageName in excludedPackages) continue
      if (!appsByPackage.containsKey(packageName)) {
        appsByPackage[packageName] = info
      }
    }

    return appsByPackage
  }

  private fun resolveHomeLauncherPackages(packageManager: PackageManager): Set<String> {
    val homeIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
    val resolved = queryIntentActivitiesCompat(packageManager, homeIntent)
    val homePackages = resolved.mapNotNull { it.activityInfo?.packageName }.toSet()
    return homePackages
  }

  private fun queryIntentActivitiesCompat(
    packageManager: PackageManager,
    intent: Intent
  ): List<ResolveInfo> {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      val flags = PackageManager.ResolveInfoFlags.of(0)
      val results = packageManager.queryIntentActivities(intent, flags)
      return results
    }

    @Suppress("DEPRECATION")
    val results = packageManager.queryIntentActivities(intent, 0)
    return results
  }

  private fun isForegroundEvent(eventType: Int): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      return eventType == UsageEvents.Event.ACTIVITY_RESUMED
    }
    @Suppress("DEPRECATION")
    return eventType == UsageEvents.Event.MOVE_TO_FOREGROUND
  }

  private fun isBackgroundEvent(eventType: Int): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      return eventType == UsageEvents.Event.ACTIVITY_PAUSED ||
        eventType == UsageEvents.Event.ACTIVITY_STOPPED
    }
    @Suppress("DEPRECATION")
    return eventType == UsageEvents.Event.MOVE_TO_BACKGROUND
  }
}
