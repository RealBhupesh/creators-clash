package com.collabclash.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.google.gson.annotations.SerializedName

@Entity(tableName = "projects")
data class Project(
    @PrimaryKey
    @SerializedName("id")
    val id: String,

    @SerializedName("title")
    val title: String,

    @SerializedName("description")
    val description: String,

    @SerializedName("type")
    val type: String,

    @SerializedName("start_date")
    val startDate: String,

    @SerializedName("end_date")
    val endDate: String,

    @SerializedName("status")
    val status: ProjectStatus,

    @SerializedName("created_by")
    val createdBy: String,

    @SerializedName("created_at")
    val createdAt: String
)

enum class ProjectStatus(val displayName: String) {
    PENDING("Pending"),
    ACTIVE("Active"),
    PAUSED("Paused"),
    COMPLETED("Completed"),
    CANCELLED("Cancelled")
}

data class ProjectMember(
    @SerializedName("id")
    val id: String? = null,

    @SerializedName("project_id")
    val projectId: String,

    @SerializedName("user_id")
    val userId: String,

    @SerializedName("role")
    val role: String,

    @SerializedName("accepted")
    val accepted: Boolean = false
)

data class ProjectWithMembers(
    val project: Project,
    val members: List<User>,
    val tasks: List<Task>? = null
)

data class Task(
    @SerializedName("id")
    val id: String? = null,

    @SerializedName("project_id")
    val projectId: String,

    @SerializedName("title")
    val title: String,

    @SerializedName("description")
    val description: String? = null,

    @SerializedName("status")
    val status: TaskStatus,

    @SerializedName("priority")
    val priority: TaskPriority,

    @SerializedName("due_date")
    val dueDate: String? = null,

    @SerializedName("created_by")
    val createdBy: String,

    @SerializedName("created_at")
    val createdAt: String? = null
)

enum class TaskStatus(val displayName: String) {
    TODO("To Do"),
    IN_PROGRESS("In Progress"),
    REVIEW("Review"),
    DONE("Done")
}

enum class TaskPriority(val displayName: String) {
    LOW("Low"),
    MEDIUM("Medium"),
    HIGH("High")
}

data class Review(
    @SerializedName("id")
    val id: String? = null,

    @SerializedName("reviewer_id")
    val reviewerId: String,

    @SerializedName("reviewed_id")
    val reviewedId: String,

    @SerializedName("project_id")
    val projectId: String,

    @SerializedName("overall_rating")
    val overallRating: Int,

    @SerializedName("communication_rating")
    val communicationRating: Int,

    @SerializedName("reliability_rating")
    val reliabilityRating: Int,

    @SerializedName("skill_rating")
    val skillRating: Int,

    @SerializedName("professionalism_rating")
    val professionalismRating: Int,

    @SerializedName("would_collaborate_again")
    val wouldCollaborateAgain: Boolean,

    @SerializedName("review_text")
    val reviewText: String? = null,

    @SerializedName("created_at")
    val createdAt: String? = null
)
