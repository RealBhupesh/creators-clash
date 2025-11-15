package com.collabclash.utils

import android.util.Patterns

object Validators {

    /**
     * Validates email format
     * Returns true if email is valid
     */
    fun isValidEmail(email: String): Boolean {
        return email.isNotEmpty() && Patterns.EMAIL_ADDRESS.matcher(email).matches()
    }

    /**
     * Validates password according to requirements:
     * - Minimum 8 characters
     * - At least one uppercase letter
     * - At least one number
     * - At least one special character
     */
    fun isValidPassword(password: String): Boolean {
        if (password.length < 8) return false

        val hasUpperCase = password.any { it.isUpperCase() }
        val hasNumber = password.any { it.isDigit() }
        val hasSpecialChar = password.any { !it.isLetterOrDigit() }

        return hasUpperCase && hasNumber && hasSpecialChar
    }

    /**
     * Validates username:
     * - 3-20 characters
     * - Alphanumeric + underscores only
     */
    fun isValidUsername(username: String): Boolean {
        if (username.length < 3 || username.length > 20) return false
        return username.matches(Regex("^[a-zA-Z0-9_]+$"))
    }

    /**
     * Validates full name:
     * - 2-50 characters
     */
    fun isValidFullName(name: String): Boolean {
        return name.length in 2..50
    }

    /**
     * Get password strength message
     */
    fun getPasswordStrengthMessage(password: String): String {
        if (password.isEmpty()) return ""
        if (password.length < 8) return "Password must be at least 8 characters"
        if (!password.any { it.isUpperCase() }) return "Password must contain at least one uppercase letter"
        if (!password.any { it.isDigit() }) return "Password must contain at least one number"
        if (!password.any { !it.isLetterOrDigit() }) return "Password must contain at least one special character"
        return "Strong password"
    }

    /**
     * Validates URL format
     */
    fun isValidUrl(url: String): Boolean {
        return Patterns.WEB_URL.matcher(url).matches()
    }
}
