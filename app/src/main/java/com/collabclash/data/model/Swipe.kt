package com.collabclash.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.google.gson.annotations.SerializedName

@Entity(tableName = "swipes")
data class Swipe(
    @PrimaryKey
    @SerializedName("id")
    val id: String,

    @SerializedName("swiper_id")
    val swiperId: String,

    @SerializedName("swiped_id")
    val swipedId: String,

    @SerializedName("direction")
    val direction: SwipeDirection,

    @SerializedName("created_at")
    val createdAt: String
)

enum class SwipeDirection {
    LEFT,   // Pass
    RIGHT,  // Like
    UP      // Super Like
}

@Entity(tableName = "matches")
data class Match(
    @PrimaryKey
    @SerializedName("id")
    val id: String,

    @SerializedName("user1_id")
    val user1Id: String,

    @SerializedName("user2_id")
    val user2Id: String,

    @SerializedName("created_at")
    val createdAt: String
)

data class MatchWithUser(
    val match: Match,
    val user: User
)

data class DiscoveryProfile(
    val user: User,
    val skills: List<Skill>,
    val portfolio: List<PortfolioItem>,
    val preferences: CollaborationPreferences,
    val compatibilityScore: Int = 0
)

data class SwipeResponse(
    @SerializedName("success")
    val success: Boolean,

    @SerializedName("is_match")
    val isMatch: Boolean = false,

    @SerializedName("match")
    val match: Match? = null,

    @SerializedName("swipes_remaining")
    val swipesRemaining: Int = 0
)
