package com.collabclash.utils

import android.content.Context
import android.content.SharedPreferences

class PreferencesManager private constructor(context: Context) {

    private val prefs: SharedPreferences = context.getSharedPreferences(
        PREFS_NAME,
        Context.MODE_PRIVATE
    )

    companion object {
        private const val PREFS_NAME = "collabclash_prefs"
        private const val KEY_AUTH_TOKEN = "auth_token"
        private const val KEY_USER_ID = "user_id"
        private const val KEY_IS_LOGGED_IN = "is_logged_in"
        private const val KEY_IS_PREMIUM = "is_premium"
        private const val KEY_DAILY_SWIPES = "daily_swipes"
        private const val KEY_LAST_SWIPE_DATE = "last_swipe_date"

        @Volatile
        private var instance: PreferencesManager? = null

        fun getInstance(context: Context): PreferencesManager {
            return instance ?: synchronized(this) {
                instance ?: PreferencesManager(context.applicationContext).also {
                    instance = it
                }
            }
        }
    }

    fun saveAuthToken(token: String) {
        prefs.edit().putString(KEY_AUTH_TOKEN, token).apply()
    }

    fun getAuthToken(): String? {
        return prefs.getString(KEY_AUTH_TOKEN, null)
    }

    fun saveUserId(userId: String) {
        prefs.edit().putString(KEY_USER_ID, userId).apply()
    }

    fun getUserId(): String? {
        return prefs.getString(KEY_USER_ID, null)
    }

    fun setLoggedIn(isLoggedIn: Boolean) {
        prefs.edit().putBoolean(KEY_IS_LOGGED_IN, isLoggedIn).apply()
    }

    fun isLoggedIn(): Boolean {
        return prefs.getBoolean(KEY_IS_LOGGED_IN, false)
    }

    fun setIsPremium(isPremium: Boolean) {
        prefs.edit().putBoolean(KEY_IS_PREMIUM, isPremium).apply()
    }

    fun isPremium(): Boolean {
        return prefs.getBoolean(KEY_IS_PREMIUM, false)
    }

    fun getDailySwipeCount(): Int {
        return prefs.getInt(KEY_DAILY_SWIPES, 0)
    }

    fun incrementSwipeCount() {
        val currentCount = getDailySwipeCount()
        prefs.edit().putInt(KEY_DAILY_SWIPES, currentCount + 1).apply()
    }

    fun resetDailySwipes() {
        prefs.edit().putInt(KEY_DAILY_SWIPES, 0).apply()
        prefs.edit().putString(KEY_LAST_SWIPE_DATE, getCurrentDate()).apply()
    }

    fun getLastSwipeDate(): String? {
        return prefs.getString(KEY_LAST_SWIPE_DATE, null)
    }

    fun clearAll() {
        prefs.edit().clear().apply()
    }

    private fun getCurrentDate(): String {
        return java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault())
            .format(java.util.Date())
    }
}
