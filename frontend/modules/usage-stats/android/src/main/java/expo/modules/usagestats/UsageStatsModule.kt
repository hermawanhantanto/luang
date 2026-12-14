package expo.modules.usagestats

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Local Expo module exposing Android Usage Access checks and UsageStatsManager queries to JS.
 */
class UsageStatsModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("UsageStats")

    AsyncFunction("hasUsageAccess") {
      val granted = UsageAccessChecker.hasUsageAccess(context)
      return@AsyncFunction granted
    }

    AsyncFunction("openUsageAccessSettings") {
      val opened = UsageAccessChecker.openUsageAccessSettings(context)
      return@AsyncFunction opened
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("getAppUsageAverages") { days: Int ->
      val apps = UsageStatsReader.getAppUsageAverages(context, days)
      return@AsyncFunction apps
    }

    AsyncFunction("getTodayUsage") { sinceEpochMs: Double ->
      val usage = UsageStatsReader.getTodayUsage(context, sinceEpochMs.toLong())
      return@AsyncFunction usage
    }

    AsyncFunction("getAppIcons") { packageNames: List<String> ->
      val icons = AppIconLoader.getAppIcons(context, packageNames)
      return@AsyncFunction icons
    }
  }
}
