package com.collabclash.ui.discovery

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.collabclash.data.model.DiscoveryProfile
import com.collabclash.data.model.ExpertiseLevel
import com.collabclash.ui.theme.*
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DiscoveryScreen(modifier: Modifier = Modifier) {
    var swipesRemaining by remember { mutableStateOf(50) }
    var currentProfileIndex by remember { mutableStateOf(0) }
    var showMatchDialog by remember { mutableStateOf(false) }

    // Mock data - will be replaced with actual API data
    val profiles = remember { getMockProfiles() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Discover") },
                actions = {
                    IconButton(onClick = { /* TODO: Open filters */ }) {
                        Icon(Icons.Default.FilterList, contentDescription = "Filters")
                    }
                }
            )
        },
        modifier = modifier
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            if (currentProfileIndex < profiles.size) {
                SwipeableProfileCard(
                    profile = profiles[currentProfileIndex],
                    onSwipeLeft = {
                        // Pass
                        currentProfileIndex++
                        swipesRemaining--
                    },
                    onSwipeRight = {
                        // Like
                        currentProfileIndex++
                        swipesRemaining--
                        // Random match for demo
                        if ((0..10).random() > 7) {
                            showMatchDialog = true
                        }
                    },
                    onSwipeUp = {
                        // Super Like
                        currentProfileIndex++
                        swipesRemaining--
                    }
                )

                // Swipes remaining counter
                Text(
                    text = "$swipesRemaining swipes remaining today",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f),
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 16.dp)
                )

                // Action buttons
                Row(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .fillMaxWidth()
                        .padding(bottom = 32.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    // Pass Button
                    FloatingActionButton(
                        onClick = {
                            currentProfileIndex++
                            swipesRemaining--
                        },
                        containerColor = Color.White,
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(
                            Icons.Default.Close,
                            contentDescription = "Pass",
                            tint = Error,
                            modifier = Modifier.size(32.dp)
                        )
                    }

                    // Super Like Button
                    FloatingActionButton(
                        onClick = {
                            currentProfileIndex++
                            swipesRemaining--
                        },
                        containerColor = Info,
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(
                            Icons.Default.Star,
                            contentDescription = "Super Like",
                            tint = Color.White,
                            modifier = Modifier.size(32.dp)
                        )
                    }

                    // Like Button
                    FloatingActionButton(
                        onClick = {
                            currentProfileIndex++
                            swipesRemaining--
                        },
                        containerColor = Success,
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(
                            Icons.Default.Favorite,
                            contentDescription = "Like",
                            tint = Color.White,
                            modifier = Modifier.size(32.dp)
                        )
                    }
                }
            } else {
                // No more profiles
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        Icons.Default.SearchOff,
                        contentDescription = null,
                        modifier = Modifier.size(64.dp),
                        tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.3f)
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        "No more profiles to show",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        "Check back later for more creators!",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f)
                    )
                }
            }
        }

        // Match Dialog
        if (showMatchDialog) {
            MatchDialog(
                onDismiss = { showMatchDialog = false },
                onSendMessage = { /* TODO: Navigate to chat */ }
            )
        }
    }
}

@Composable
fun SwipeableProfileCard(
    profile: DiscoveryProfile,
    onSwipeLeft: () -> Unit,
    onSwipeRight: () -> Unit,
    onSwipeUp: () -> Unit
) {
    val offsetX = remember { Animatable(0f) }
    val offsetY = remember { Animatable(0f) }
    val rotation = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .height(600.dp)
            .graphicsLayer {
                translationX = offsetX.value
                translationY = offsetY.value
                rotationZ = rotation.value
            }
            .pointerInput(Unit) {
                detectDragGestures(
                    onDragEnd = {
                        scope.launch {
                            when {
                                offsetX.value > 300 -> {
                                    // Swipe right
                                    offsetX.animateTo(1000f, animationSpec = tween(200))
                                    onSwipeRight()
                                    offsetX.snapTo(0f)
                                    rotation.snapTo(0f)
                                }
                                offsetX.value < -300 -> {
                                    // Swipe left
                                    offsetX.animateTo(-1000f, animationSpec = tween(200))
                                    onSwipeLeft()
                                    offsetX.snapTo(0f)
                                    rotation.snapTo(0f)
                                }
                                offsetY.value < -300 -> {
                                    // Swipe up
                                    offsetY.animateTo(-1000f, animationSpec = tween(200))
                                    onSwipeUp()
                                    offsetY.snapTo(0f)
                                }
                                else -> {
                                    // Return to center
                                    offsetX.animateTo(0f)
                                    offsetY.animateTo(0f)
                                    rotation.animateTo(0f)
                                }
                            }
                        }
                    }
                ) { change, dragAmount ->
                    change.consume()
                    scope.launch {
                        offsetX.snapTo(offsetX.value + dragAmount.x)
                        offsetY.snapTo(offsetY.value + dragAmount.y)
                        rotation.snapTo(offsetX.value / 20)
                    }
                }
            },
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 8.dp)
    ) {
        Box {
            Column(modifier = Modifier.fillMaxSize()) {
                // Profile Photo
                AsyncImage(
                    model = profile.user.profilePhotoUrl ?: "https://via.placeholder.com/400",
                    contentDescription = "Profile Photo",
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(400.dp),
                    contentScale = ContentScale.Crop
                )

                // Profile Info
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp)
                ) {
                    // Name and Creator Type
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = profile.user.fullName,
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "@${profile.user.username}",
                                style = MaterialTheme.typography.bodyLarge,
                                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                            )
                        }

                        if (profile.user.creatorType != null) {
                            AssistChip(
                                onClick = { },
                                label = { Text(profile.user.creatorType) }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Bio
                    if (profile.user.bio != null) {
                        Text(
                            text = profile.user.bio,
                            style = MaterialTheme.typography.bodyMedium,
                            maxLines = 3
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                    }

                    // Skills
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        profile.skills.take(3).forEach { skill ->
                            SkillChip(
                                skillName = skill.skillName,
                                expertiseLevel = skill.expertiseLevel
                            )
                        }
                    }

                    // Location
                    if (profile.user.location != null) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Default.LocationOn,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                                tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                text = profile.user.location,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                            )
                        }
                    }
                }
            }

            // Verified Badge
            if (profile.user.isVerified) {
                Icon(
                    Icons.Default.Verified,
                    contentDescription = "Verified",
                    tint = Info,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(16.dp)
                        .size(32.dp)
                )
            }
        }
    }
}

@Composable
fun SkillChip(skillName: String, expertiseLevel: ExpertiseLevel) {
    val chipColor = when (expertiseLevel) {
        ExpertiseLevel.BEGINNER -> Beginner
        ExpertiseLevel.INTERMEDIATE -> Intermediate
        ExpertiseLevel.EXPERT -> Expert
    }

    AssistChip(
        onClick = { },
        label = {
            Text(
                text = skillName,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White
            )
        },
        colors = AssistChipDefaults.assistChipColors(
            containerColor = chipColor
        )
    )
}

@Composable
fun MatchDialog(onDismiss: () -> Unit, onSendMessage: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = {
            Icon(
                Icons.Default.Favorite,
                contentDescription = null,
                tint = Secondary,
                modifier = Modifier.size(48.dp)
            )
        },
        title = {
            Text(
                text = "It's a Match!",
                style = MaterialTheme.typography.headlineMedium,
                color = Secondary
            )
        },
        text = {
            Text("Start chatting now and begin your collaboration journey!")
        },
        confirmButton = {
            Button(onClick = {
                onSendMessage()
                onDismiss()
            }) {
                Text("Send Message")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Keep Swiping")
            }
        }
    )
}

// Mock data function
fun getMockProfiles(): List<DiscoveryProfile> {
    // Return empty list for now - will be populated from API
    return emptyList()
}
