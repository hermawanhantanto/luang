package expo.modules.usagestats

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.util.Base64
import java.io.ByteArrayOutputStream

/**
 * Encodes an installed Android application icon Drawable as a compact PNG data URI.
 */
internal object AppIconEncoder {
  private const val DEFAULT_ICON_SIZE_PX = 64

  fun encodeDrawableToDataUri(
    drawable: Drawable,
    sizePx: Int = DEFAULT_ICON_SIZE_PX
  ): String? {
    val targetSize = sizePx.coerceIn(16, 128)
    val bitmap = Bitmap.createBitmap(targetSize, targetSize, Bitmap.Config.ARGB_8888)
    return try {
      val safeDrawable = drawable.constantState?.newDrawable()?.mutate() ?: drawable
      val canvas = Canvas(bitmap)
      safeDrawable.setBounds(0, 0, targetSize, targetSize)
      safeDrawable.draw(canvas)

      val output = ByteArrayOutputStream()
      bitmap.compress(Bitmap.CompressFormat.PNG, 90, output)
      val base64 = Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP)
      val dataUri = "data:image/png;base64,$base64"
      dataUri
    } catch (_: Exception) {
      null
    } finally {
      bitmap.recycle()
    }
  }
}
