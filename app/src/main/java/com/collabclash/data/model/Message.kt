package com.collabclash.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.google.gson.annotations.SerializedName

@Entity(tableName = "messages")
data class Message(
    @PrimaryKey
    @SerializedName("id")
    val id: String,

    @SerializedName("sender_id")
    val senderId: String,

    @SerializedName("receiver_id")
    val receiverId: String,

    @SerializedName("match_id")
    val matchId: String,

    @SerializedName("message_type")
    val messageType: MessageType,

    @SerializedName("content")
    val content: String,

    @SerializedName("created_at")
    val createdAt: String,

    @SerializedName("read_at")
    val readAt: String? = null
)

enum class MessageType {
    TEXT,
    IMAGE,
    VIDEO,
    VOICE,
    DOCUMENT
}

data class Conversation(
    @SerializedName("match_id")
    val matchId: String,

    @SerializedName("other_user")
    val otherUser: User,

    @SerializedName("last_message")
    val lastMessage: Message?,

    @SerializedName("unread_count")
    val unreadCount: Int = 0,

    @SerializedName("is_online")
    val isOnline: Boolean = false
)

data class SendMessageRequest(
    @SerializedName("match_id")
    val matchId: String,

    @SerializedName("receiver_id")
    val receiverId: String,

    @SerializedName("message_type")
    val messageType: MessageType,

    @SerializedName("content")
    val content: String
)

data class SendMessageResponse(
    @SerializedName("success")
    val success: Boolean,

    @SerializedName("message")
    val message: Message
)
