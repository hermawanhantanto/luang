package expo.modules.usagestats

import android.content.Context
import android.content.pm.PackageManager

/**
 * Loads launcher icons for specific installed packages as PNG data URIs.
 * A package that is not installed or not visible to Luang gets a null icon.
 */
internal object AppIconLoader {
  private const val MAX_PACKAGES = 50

  fun getAppIcons(context: Context, packageNames: List<String>): List<Map<String, Any?>> {
    val packageManager = context.packageManager
    val results = packageNames
      .distinct()
      .take(MAX_PACKAGES)
      .map { packageName ->
        mapOf(
          "packageName" to packageName,
          "iconUri" to loadIconUri(packageManager, packageName)
        )
      }
    return results
  }

  private fun loadIconUri(packageManager: PackageManager, packageName: String): String? {
    val iconUri = try {
      val drawable = packageManager.getApplicationIcon(packageName)
      AppIconEncoder.encodeDrawableToDataUri(drawable)
    } catch (_: PackageManager.NameNotFoundException) {
      null
    } catch (_: Exception) {
      null
    }
    return iconUri
  }
}
