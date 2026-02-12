package com.neonfun

import com.facebook.react.common.assets.ReactFontManager

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    ReactFontManager.getInstance().addCustomFont(this, "SUSE", R.font.suse)
    ReactFontManager.getInstance().addCustomFont(this, "Pacifico", R.font.pacifico)
    ReactFontManager.getInstance().addCustomFont(this, "Gloria Hallelujah", R.font.gloria_hallelujah)
    loadReactNative(this)
  }
}
