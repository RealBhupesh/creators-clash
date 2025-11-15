package com.collabclash.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.google.gson.annotations.SerializedName

@Entity(tableName = "users")
data class User(
    @PrimaryKey
    @SerializedName("id")
    val id: String,

    @SerializedName("email")
    val email: String,

    @SerializedName("username")
    val username: String,

    @SerializedName("full_name")
    val fullName: String,

    @SerializedName("bio")
    val bio: String? = null,

    @SerializedName("location")
    val location: String? = null,

    @SerializedName("creator_type")
    val creatorType: String? = null,

    @SerializedName("profile_photo_url")
    val profilePhotoUrl: String? = null,

    @SerializedName("cover_photo_url")
    val coverPhotoUrl: String? = null,

    @SerializedName("is_verified")
    val isVerified: Boolean = false,

    @SerializedName("is_premium")
    val isPremium: Boolean = false,

    @SerializedName("created_at")
    val createdAt: String? = null,

    @SerializedName("last_active_at")
    val lastActiveAt: String? = null
)

data class Skill(
    @SerializedName("id")
    val id: String? = null,

    @SerializedName("user_id")
    val userId: String,

    @SerializedName("skill_name")
    val skillName: String,

    @SerializedName("expertise_level")
    val expertiseLevel: ExpertiseLevel
)

enum class ExpertiseLevel(val displayName: String, val years: String) {
    BEGINNER("Beginner", "0-1 years"),
    INTERMEDIATE("Intermediate", "1-3 years"),
    EXPERT("Expert", "3+ years")
}

data class PortfolioItem(
    @SerializedName("id")
    val id: String? = null,

    @SerializedName("user_id")
    val userId: String,

    @SerializedName("title")
    val title: String,

    @SerializedName("description")
    val description: String,

    @SerializedName("media_url")
    val mediaUrl: String,

    @SerializedName("link")
    val link: String? = null,

    @SerializedName("created_at")
    val createdAt: String? = null
)

data class CollaborationPreferences(
    @SerializedName("looking_for")
    val lookingFor: List<String>,

    @SerializedName("time_commitment")
    val timeCommitment: TimeCommitment,

    @SerializedName("roles_needed")
    val rolesNeeded: List<String>,

    @SerializedName("collaboration_style")
    val collaborationStyle: CollaborationStyle
)

enum class TimeCommitment(val displayName: String) {
    HOURS_1_5("1-5 hours/week"),
    HOURS_5_10("5-10 hours/week"),
    HOURS_10_20("10-20 hours/week"),
    HOURS_20_PLUS("20+ hours/week")
}

enum class CollaborationStyle(val displayName: String) {
    REMOTE_ONLY("Remote only"),
    HYBRID("Hybrid"),
    IN_PERSON("In-person preferred")
}

enum class CreatorType(val displayName: String) {
    DESIGNER("Designer"),
    DEVELOPER("Developer"),
    WRITER("Writer"),
    MARKETER("Marketer"),
    VIDEOGRAPHER("Videographer/Photographer"),
    MUSICIAN("Musician/Audio Producer"),
    OTHER("Other")
}

data class UserProfile(
    val user: User,
    val skills: List<Skill>,
    val portfolio: List<PortfolioItem>,
    val preferences: CollaborationPreferences,
    val stats: UserStats? = null
)

data class UserStats(
    @SerializedName("projects_completed")
    val projectsCompleted: Int = 0,

    @SerializedName("followers")
    val followers: Int = 0,

    @SerializedName("following")
    val following: Int = 0,

    @SerializedName("rating")
    val rating: Float = 0f
)
