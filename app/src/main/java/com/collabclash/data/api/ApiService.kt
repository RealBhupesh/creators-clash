package com.collabclash.data.api

import com.collabclash.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {

    // Authentication
    @POST("auth/signup")
    suspend fun signUp(@Body request: SignUpRequest): Response<AuthResponse>

    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>

    @POST("auth/google")
    suspend fun googleAuth(@Body request: GoogleAuthRequest): Response<AuthResponse>

    @POST("auth/logout")
    suspend fun logout(): Response<ApiResponse<Unit>>

    @POST("auth/verify-email")
    suspend fun verifyEmail(@Body request: VerifyEmailRequest): Response<ApiResponse<Unit>>

    @POST("auth/forgot-password")
    suspend fun forgotPassword(@Body request: ForgotPasswordRequest): Response<ApiResponse<Unit>>

    @POST("auth/reset-password")
    suspend fun resetPassword(@Body request: ResetPasswordRequest): Response<ApiResponse<Unit>>

    // User Profile
    @GET("users/{id}")
    suspend fun getUserProfile(@Path("id") userId: String): Response<ApiResponse<UserProfile>>

    @PUT("users/{id}")
    suspend fun updateUserProfile(
        @Path("id") userId: String,
        @Body user: User
    ): Response<ApiResponse<User>>

    @DELETE("users/{id}")
    suspend fun deleteAccount(@Path("id") userId: String): Response<ApiResponse<Unit>>

    @GET("users/{id}/portfolio")
    suspend fun getPortfolio(@Path("id") userId: String): Response<ApiResponse<List<PortfolioItem>>>

    @POST("users/{id}/portfolio")
    suspend fun addPortfolioItem(
        @Path("id") userId: String,
        @Body item: PortfolioItem
    ): Response<ApiResponse<PortfolioItem>>

    // Discovery & Matching
    @GET("discovery/profiles")
    suspend fun getDiscoveryProfiles(
        @Query("limit") limit: Int = 10
    ): Response<ApiResponse<List<DiscoveryProfile>>>

    @POST("swipes")
    suspend fun recordSwipe(@Body swipe: Swipe): Response<SwipeResponse>

    @GET("matches")
    suspend fun getMatches(): Response<ApiResponse<List<MatchWithUser>>>

    // Messaging
    @GET("conversations")
    suspend fun getConversations(): Response<ApiResponse<List<Conversation>>>

    @GET("conversations/{id}/messages")
    suspend fun getMessages(
        @Path("id") conversationId: String,
        @Query("limit") limit: Int = 50,
        @Query("offset") offset: Int = 0
    ): Response<ApiResponse<List<Message>>>

    @POST("conversations/{id}/messages")
    suspend fun sendMessage(
        @Path("id") conversationId: String,
        @Body request: SendMessageRequest
    ): Response<SendMessageResponse>

    @DELETE("messages/{id}")
    suspend fun deleteMessage(@Path("id") messageId: String): Response<ApiResponse<Unit>>

    // Projects
    @GET("projects")
    suspend fun getProjects(): Response<ApiResponse<List<ProjectWithMembers>>>

    @POST("projects")
    suspend fun createProject(@Body project: Project): Response<ApiResponse<Project>>

    @GET("projects/{id}")
    suspend fun getProject(@Path("id") projectId: String): Response<ApiResponse<ProjectWithMembers>>

    @PUT("projects/{id}")
    suspend fun updateProject(
        @Path("id") projectId: String,
        @Body project: Project
    ): Response<ApiResponse<Project>>

    @POST("projects/{id}/members")
    suspend fun addProjectMember(
        @Path("id") projectId: String,
        @Body member: ProjectMember
    ): Response<ApiResponse<ProjectMember>>

    @POST("projects/{id}/tasks")
    suspend fun createTask(
        @Path("id") projectId: String,
        @Body task: Task
    ): Response<ApiResponse<Task>>

    @PUT("tasks/{id}")
    suspend fun updateTask(
        @Path("id") taskId: String,
        @Body task: Task
    ): Response<ApiResponse<Task>>

    // Reviews
    @POST("reviews")
    suspend fun submitReview(@Body review: Review): Response<ApiResponse<Review>>

    @GET("users/{id}/reviews")
    suspend fun getUserReviews(@Path("id") userId: String): Response<ApiResponse<List<Review>>>

    // Subscriptions
    @POST("subscriptions")
    suspend fun createSubscription(
        @Body request: Map<String, String>
    ): Response<ApiResponse<Unit>>

    @GET("subscriptions/current")
    suspend fun getCurrentSubscription(): Response<ApiResponse<Map<String, Any>>>

    @POST("subscriptions/cancel")
    suspend fun cancelSubscription(): Response<ApiResponse<Unit>>
}
