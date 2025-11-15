package com.collabclash.ui.main

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import com.collabclash.ui.discovery.DiscoveryScreen

sealed class BottomNavItem(
    val route: String,
    val icon: ImageVector,
    val label: String
) {
    object Discover : BottomNavItem("discover", Icons.Default.Explore, "Discover")
    object Matches : BottomNavItem("matches", Icons.Default.Favorite, "Matches")
    object Messages : BottomNavItem("messages", Icons.Default.Message, "Messages")
    object Profile : BottomNavItem("profile", Icons.Default.Person, "Profile")
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen() {
    var selectedTab by remember { mutableStateOf(0) }
    val navItems = listOf(
        BottomNavItem.Discover,
        BottomNavItem.Matches,
        BottomNavItem.Messages,
        BottomNavItem.Profile
    )

    Scaffold(
        bottomBar = {
            NavigationBar {
                navItems.forEachIndexed { index, item ->
                    NavigationBarItem(
                        icon = {
                            Icon(
                                imageVector = item.icon,
                                contentDescription = item.label
                            )
                        },
                        label = { Text(item.label) },
                        selected = selectedTab == index,
                        onClick = { selectedTab = index }
                    )
                }
            }
        }
    ) { paddingValues ->
        when (selectedTab) {
            0 -> DiscoveryScreen(modifier = Modifier.padding(paddingValues))
            1 -> MatchesScreen(modifier = Modifier.padding(paddingValues))
            2 -> MessagesScreen(modifier = Modifier.padding(paddingValues))
            3 -> ProfileScreen(modifier = Modifier.padding(paddingValues))
        }
    }
}

@Composable
fun MatchesScreen(modifier: Modifier = Modifier) {
    // TODO: Implement matches screen
    Text("Matches Screen", modifier = modifier)
}

@Composable
fun MessagesScreen(modifier: Modifier = Modifier) {
    // TODO: Implement messages screen
    Text("Messages Screen", modifier = modifier)
}

@Composable
fun ProfileScreen(modifier: Modifier = Modifier) {
    // TODO: Implement profile screen
    Text("Profile Screen", modifier = modifier)
}
