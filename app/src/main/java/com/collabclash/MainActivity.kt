package com.collabclash

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.collabclash.ui.navigation.CollabClashNavigation
import com.collabclash.ui.theme.CollabClashTheme
import com.collabclash.utils.PreferencesManager

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            CollabClashTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    val isLoggedIn = PreferencesManager.getInstance(this).isLoggedIn()
                    CollabClashNavigation(isLoggedIn = isLoggedIn)
                }
            }
        }
    }
}
