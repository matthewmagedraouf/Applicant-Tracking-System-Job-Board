/**
 * API client for LeanOn Hub ATS
 * Handles authentication, token refresh, and API calls
 */

import { toast } from 'sonner'

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1'

// Types
export interface User {
  id: number
  email: string
  username: string
  first_name: string
  last_name: string
  full_name: string
  profile_photo?: string
  user_type: 'candidate' | 'recruiter' | 'admin'
  is_email_verified: boolean
  profile_completed: boolean
  profile_completion_percentage: number
  last_login: string
  date_joined: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface LoginCredentials {
  email: string
  password: string
  remember_me?: boolean
}

export interface RegisterData {
  email: string
  password: string
  password_confirm: string
}

export interface ApiResponse<T = unknown> {
  message?: string
  user?: User
  tokens?: AuthTokens
  email_verification_required?: boolean
  error?: boolean
  details?: Record<string, unknown>
  data?: T
}

export interface ApiError {
  message: string
  details?: Record<string, unknown>
  status: number
}

// Job-related types
export interface Company {
  id: number
  name: string
  logo?: string
  description: string
  website?: string
  linkedin_url?: string
  industry: string
  company_size: string
  founded_year?: number
  headquarters_country: string
  headquarters_city: string
  headquarters_location: string
  verified: boolean
  is_active: boolean
}

export interface Job {
  id: number
  title: string
  company: Company
  job_type: string
  experience_level: string
  work_arrangement: string
  location_display: string
  location_country: string
  location_city: string
  location_address?: string
  salary_range_display: string
  salary_min?: number
  salary_max?: number
  salary_currency: string
  salary_period: string
  status: string
  is_featured: boolean
  view_count: number
  application_count: number
  published_at: string
  days_since_posted: number
  application_deadline?: string
  description?: string
  requirements?: string
  nice_to_have?: string
  benefits?: string
  priority?: string
  max_applications?: number
  requires_cover_letter: boolean
  requires_portfolio: boolean
  custom_questions?: JobQuestion[]
  skills_required_list: string[]
  tags_list: string[]
  created_at: string
  updated_at: string
}

export interface JobQuestion {
  id: number
  question_text: string
  question_type: string
  is_required: boolean
  help_text?: string
  choices: string[]
  min_length?: number
  max_length?: number
  display_order: number
}

export interface JobsResponse {
  count: number
  next?: string
  previous?: string
  results: {
    jobs: Job[]
    total_count: number
    featured_count: number
  }
}

export interface JobSearchParams {
  search?: string
  location?: string
  job_type?: string
  experience_level?: string
  work_arrangement?: string
  company?: string
  industry?: string
  salary_min?: number
  salary_max?: number
  featured_only?: boolean
  posted_since?: number
  ordering?: string
  page?: number
  page_size?: number
}

export interface JobStatistics {
  total_jobs: number
  total_companies: number
  featured_jobs: number
  job_types: { job_type: string; count: number }[]
  experience_levels: { experience_level: string; count: number }[]
  top_industries: { industry: string; job_count: number }[]
  last_updated: string
}

export interface JobFilters {
  job_types: string[]
  experience_levels: string[]
  work_arrangements: string[]
  locations: string[]
  industries: string[]
}

// Application-related types
export interface JobApplication {
  id: number
  job_title: string
  company_name: string
  company_logo?: string
  location_display: string
  status: string
  current_stage: number
  completion_percentage: number
  profile_match_score: number
  recruiter_rating?: number
  applied_at: string
  last_updated: string
  days_since_applied: number
  assigned_recruiter_name?: string
  next_interview?: ApplicationInterview
  application_completed: boolean
}

export interface ApplicationDetail {
  id: number
  job: Job
  status: string
  current_stage: number
  stage_1_completed: boolean
  stage_2_completed: boolean
  stage_3_completed: boolean
  application_completed: boolean
  cover_letter: string
  assigned_recruiter_name?: string
  recruiter_notes?: string
  profile_match_score: number
  recruiter_rating?: number
  source: string
  applied_at: string
  last_updated: string
  reviewed_at?: string
  status_changed_at?: string
  days_since_applied: number
  completion_percentage: number
  screening_answers: ScreeningAnswer[]
  job_question_answers: JobQuestionAnswer[]
  status_logs: ApplicationStatusLog[]
  interviews: ApplicationInterview[]
  next_interview?: ApplicationInterview
}

export interface ScreeningQuestion {
  id: number
  question_text: string
  question_type: string
  is_required: boolean
  display_order: number
  choices: string[]
}

export interface ScreeningAnswer {
  id: number
  question: ScreeningQuestion
  question_id: number
  answer_text: string
  created_at: string
  updated_at: string
}

export interface JobQuestionAnswer {
  id: number
  question: JobQuestion
  question_id: number
  answer_text: string
  answer_file?: string
  created_at: string
  updated_at: string
}

export interface ApplicationStatusLog {
  id: number
  old_status: string
  new_status: string
  changed_by_name: string
  notes: string
  changed_at: string
}

export interface ApplicationInterview {
  id: number
  interview_type: string
  scheduled_date: string
  duration_minutes: number
  location?: string
  meeting_link?: string
  interviewer_name: string
  additional_interviewer_names: string[]
  status: string
  interview_notes?: string
  candidate_feedback?: string
  technical_score?: number
  communication_score?: number
  cultural_fit_score?: number
  overall_score?: number
  average_score?: number
  created_at: string
  updated_at: string
}

export interface ApplicationsResponse {
  count: number
  next?: string
  previous?: string
  results: {
    applications: JobApplication[]
    total_count: number
    status_counts: Record<string, number>
  }
}

export interface ApplicationCreateData {
  job_id: number
  cover_letter?: string
  source?: string
  screening_answers?: Array<{
    question_id: number
    answer_text: string
  }>
  job_question_answers?: Array<{
    question_id: number
    answer_text: string
    answer_file?: File
  }>
}

export interface ApplicationEligibility {
  eligible: boolean
  reason?: string
  message: string
  completion_percentage?: number
  incomplete_sections?: string[]
  application_id?: number
  application_status?: string
  job_title?: string
  company_name?: string
}

export interface ApplicationStatistics {
  total_applications: number
  status_counts: Record<string, number>
  stage_counts: Record<string, number>
  recent_activity: Array<{
    id: number
    job_title: string
    company_name: string
    status: string
    applied_at: string
    days_since_applied: number
  }>
  average_match_score: number
  last_updated: string
}

// Profile completion types
export interface PersonalInfo {
  id?: number
  first_name: string
  middle_name: string
  last_name: string
  birth_date: string
  gender: string
  nationality: string
  country?: string
  city?: string
  residence_area?: string
  marital_status: string
  military_service: string
  dependents: number
  owns_car: boolean
  has_driving_license: boolean
  profile_photo?: string
}

export interface ContactInfo {
  id?: number
  street_address: string
  country: string
  city: string
  residence_area: string
  postal_code?: string
  area: string
  mobile_number_1: string
  mobile_number_2?: string
  home_number?: string
  linkedin_url: string
  github_url?: string
  stackoverflow_url?: string
  portfolio_url?: string
  facebook_url?: string
  instagram_url?: string
}

export interface ProfessionalInfo {
  id?: number
  notice_period: string
  last_net_salary: number
  salary_currency: string
  monthly_allowances?: number
  yearly_bonus?: number
  yearly_incentives?: number
  yearly_commission?: number
  yearly_profit_sharing?: number
  medical_insurance: boolean
  social_insurance: boolean
  career_level: string
  min_salary_expectation: number
  expectation_currency: string
  preferred_job_types: string[]
  preferred_work_places: string[]
  job_search_status: string
}

export interface WorkExperience {
  id?: number
  company_name: string
  job_title: string
  company_head_count: string
  industry: string
  work_country: string
  work_city: string
  working_district: string
  start_date: string
  end_date?: string
  is_current_job: boolean
  job_description: string
  key_achievements?: string
  skills_used: string[]
  display_order: number
}

export interface Education {
  id?: number
  degree_type: string
  field_of_study: string
  country: string
  institution_name: string
  start_date: string
  end_date: string
  gpa?: number
  description?: string
  achievements?: string
  display_order: number
}

export interface Skill {
  id?: number
  skill_name: string
  skill_category: string
  proficiency_level?: string
  interest_level?: string
  years_of_experience?: number
}

export interface ProfileCompletion {
  overall_completion_percentage: number
  profile_quality_score: number
  personal_info_complete: boolean
  contact_info_complete: boolean
  professional_info_complete: boolean
  work_experience_complete: boolean
  education_complete: boolean
  skills_complete: boolean
  leadership_experience_complete: boolean
  certifications_complete: boolean
  attachments_complete: boolean
  last_updated: string
}

export interface ProfileCompletionStatus {
  id: number
  personal_info_complete: boolean
  contact_info_complete: boolean
  professional_info_complete: boolean
  work_experience_complete: boolean
  education_complete: boolean
  skills_complete: boolean
  leadership_experience_complete: boolean
  certifications_complete: boolean
  attachments_complete: boolean
  overall_completion_percentage: number
  profile_quality_score: number
  last_updated: string
  last_completion_check: string
  user: number
}

// Token management
class TokenManager {
  private static readonly ACCESS_TOKEN_KEY = 'leanon_access_token'
  private static readonly REFRESH_TOKEN_KEY = 'leanon_refresh_token'
  private static readonly USER_KEY = 'leanon_user'

  static getAccessToken(): string | null {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(this.ACCESS_TOKEN_KEY)
  }

  static getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(this.REFRESH_TOKEN_KEY)
  }

  static getUser(): User | null {
    if (typeof window === 'undefined') return null
    const userStr = localStorage.getItem(this.USER_KEY)
    return userStr ? JSON.parse(userStr) : null
  }

  static setTokens(tokens: AuthTokens): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(this.ACCESS_TOKEN_KEY, tokens.access)
    localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refresh)
  }

  static setUser(user: User): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(this.USER_KEY, JSON.stringify(user))
  }

  static clearAll(): void {
    if (typeof window === 'undefined') return
    localStorage.removeItem(this.ACCESS_TOKEN_KEY)
    localStorage.removeItem(this.REFRESH_TOKEN_KEY)
    localStorage.removeItem(this.USER_KEY)
  }

  static isAuthenticated(): boolean {
    return !!this.getAccessToken()
  }
}

// API Client class
class ApiClient {
  private baseURL: string
  private isRefreshing = false
  private refreshPromise: Promise<string> | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async refreshAccessToken(): Promise<string> {
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise
    }

    this.isRefreshing = true
    this.refreshPromise = this.performTokenRefresh()

    try {
      const newAccessToken = await this.refreshPromise
      this.isRefreshing = false
      this.refreshPromise = null
      return newAccessToken
    } catch (error) {
      this.isRefreshing = false
      this.refreshPromise = null
      throw error
    }
  }

  private async performTokenRefresh(): Promise<string> {
    const refreshToken = TokenManager.getRefreshToken()
    
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    let response: Response
    
    try {
      response = await fetch(`${this.baseURL}/auth/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken }),
      })
    } catch (networkError) {
      TokenManager.clearAll()
      window.location.href = '/login'
      throw new Error('Network error during token refresh')
    }

    if (!response.ok) {
      TokenManager.clearAll()
      window.location.href = '/login'
      throw new Error('Token refresh failed')
    }

    let data: any
    try {
      data = await response.json()
    } catch (parseError) {
      TokenManager.clearAll()
      window.location.href = '/login'
      throw new Error('Invalid response from token refresh')
    }
    TokenManager.setTokens({ access: data.access, refresh: refreshToken })
    return data.access
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    // Add authorization header if available
    const accessToken = TokenManager.getAccessToken()
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`
    }

    let response: Response
    
    try {
      response = await fetch(url, {
        ...options,
        headers,
      })
    } catch (networkError) {
      throw {
        message: 'Connection error. Please check your internet connection and try again.',
        details: networkError instanceof Error ? networkError.message : 'Network request failed',
        status: 0,
      } as ApiError
    }

    // If token expired, try to refresh
    if (response.status === 401 && accessToken) {
      try {
        const newAccessToken = await this.refreshAccessToken()
        headers.Authorization = `Bearer ${newAccessToken}`
        
        try {
          response = await fetch(url, {
            ...options,
            headers,
          })
        } catch (retryNetworkError) {
          throw {
            message: 'Connection error during retry. Please check your internet connection.',
            details: retryNetworkError instanceof Error ? retryNetworkError.message : 'Retry network request failed',
            status: 0,
          } as ApiError
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        TokenManager.clearAll()
        window.location.href = '/login'
        throw new Error('Authentication failed')
      }
    }

    let data: any
    
    // Try to parse JSON, but handle cases where response is not JSON
    try {
      data = await response.json()
    } catch (parseError) {
      // If JSON parsing fails, get the text response instead
      const text = await response.text()
      if (!response.ok) {
        throw {
          message: `HTTP ${response.status}: ${response.statusText}`,
          details: text,
          status: response.status,
        } as ApiError
      }
      // If response is ok but not JSON, return the text
      return text as T
    }

    if (!response.ok) {
      throw {
        message: data.message || 'An error occurred',
        details: data.details || data,
        status: response.status,
      } as ApiError
    }

    return data
  }

  // Authentication methods
  async login(credentials: LoginCredentials): Promise<ApiResponse> {
    const response = await this.makeRequest<ApiResponse>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    if (response.tokens && response.user) {
      TokenManager.setTokens(response.tokens)
      TokenManager.setUser(response.user)
    }

    return response
  }

  async register(data: RegisterData): Promise<ApiResponse> {
    const response = await this.makeRequest<ApiResponse>('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(data),
    })

    if (response.tokens && response.user) {
      TokenManager.setTokens(response.tokens)
      TokenManager.setUser(response.user)
    }

    return response
  }

  async logout(): Promise<void> {
    const refreshToken = TokenManager.getRefreshToken()
    
    try {
      await this.makeRequest('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh: refreshToken }),
      })
    } catch (error) {
      console.error('Logout API call failed:', error)
    } finally {
      TokenManager.clearAll()
    }
  }

  async verifyEmail(token: string): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/verify-email/', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
  }

  async resendVerification(email: string): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/resend-verification/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  async requestPasswordReset(email: string): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/password/reset/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/password/reset/confirm/', {
      method: 'POST',
      body: JSON.stringify({
        token,
        new_password: newPassword,
        new_password_confirm: newPassword,
      }),
    })
  }

  async changePassword(
    oldPassword: string,
    newPassword: string
  ): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/password/change/', {
      method: 'POST',
      body: JSON.stringify({
        old_password: oldPassword,
        new_password: newPassword,
        new_password_confirm: newPassword,
      }),
    })
  }

  async checkAuth(): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/check-auth/')
  }

  async getUserProfile(): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/profile/')
  }

  async updateUserProfile(data: Partial<User>): Promise<ApiResponse> {
    return this.makeRequest<ApiResponse>('/auth/profile/', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  // Job-related methods
  async getJobs(params?: JobSearchParams): Promise<JobsResponse> {
    const queryString = params ? '?' + new URLSearchParams(
      Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null) {
          acc[key] = String(value)
        }
        return acc
      }, {} as Record<string, string>)
    ).toString() : ''
    
    return this.makeRequest<JobsResponse>(`/jobs/${queryString}`)
  }

  async searchJobs(params: JobSearchParams): Promise<JobsResponse> {
    const queryString = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null) {
          acc[key] = String(value)
        }
        return acc
      }, {} as Record<string, string>)
    ).toString()
    
    return this.makeRequest<JobsResponse>(`/jobs/search/?${queryString}`)
  }

  async getJob(id: number): Promise<Job> {
    return this.makeRequest<Job>(`/jobs/${id}/`)
  }

  async getJobStatistics(): Promise<JobStatistics> {
    return this.makeRequest<JobStatistics>('/jobs/statistics/')
  }

  async getJobFilters(): Promise<JobFilters> {
    return this.makeRequest<JobFilters>('/jobs/filters/')
  }

  async getCompanies(): Promise<{ count: number; results: Company[] }> {
    return this.makeRequest<{ count: number; results: Company[] }>('/jobs/companies/')
  }

  async getCompany(id: number): Promise<Company> {
    return this.makeRequest<Company>(`/jobs/companies/${id}/`)
  }

  async getCompanyJobs(id: number): Promise<{ count: number; results: Job[] }> {
    return this.makeRequest<{ count: number; results: Job[] }>(`/jobs/companies/${id}/jobs/`)
  }

  // Application methods
  async createApplication(data: ApplicationCreateData): Promise<ApplicationDetail> {
    const formData = new FormData()
    formData.append('job_id', data.job_id.toString())
    
    if (data.cover_letter) {
      formData.append('cover_letter', data.cover_letter)
    }
    
    if (data.source) {
      formData.append('source', data.source)
    }

    // Add screening answers
    if (data.screening_answers) {
      data.screening_answers.forEach((answer, index) => {
        formData.append(`screening_answers[${index}].question_id`, answer.question_id.toString())
        formData.append(`screening_answers[${index}].answer_text`, answer.answer_text)
      })
    }

    // Add job question answers
    if (data.job_question_answers) {
      data.job_question_answers.forEach((answer, index) => {
        formData.append(`job_question_answers[${index}].question_id`, answer.question_id.toString())
        formData.append(`job_question_answers[${index}].answer_text`, answer.answer_text)
        if (answer.answer_file) {
          formData.append(`job_question_answers[${index}].answer_file`, answer.answer_file)
        }
      })
    }

    return this.makeRequest<ApplicationDetail>('/applications/', {
      method: 'POST',
      body: formData,
      headers: {}, // Remove Content-Type to let browser set it for FormData
    })
  }

  async getApplications(params?: {
    status?: string
    stage?: number
    company?: string
    search?: string
    page?: number
    page_size?: number
  }): Promise<ApplicationsResponse> {
    const queryString = params ? '?' + new URLSearchParams(
      Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null) {
          acc[key] = String(value)
        }
        return acc
      }, {} as Record<string, string>)
    ).toString() : ''
    
    return this.makeRequest<ApplicationsResponse>(`/applications/list/${queryString}`)
  }

  async getApplication(id: number): Promise<ApplicationDetail> {
    return this.makeRequest<ApplicationDetail>(`/applications/${id}/`)
  }

  async updateApplicationStage(id: number, stageNumber: number, completed: boolean = true): Promise<{
    message: string
    stage_progress: {
      stage_1_completed: boolean
      stage_2_completed: boolean
      stage_3_completed: boolean
      application_completed: boolean
      current_stage: number
      completion_percentage: number
    }
  }> {
    return this.makeRequest(`/applications/${id}/stage/`, {
      method: 'PATCH',
      body: JSON.stringify({
        stage_number: stageNumber,
        completed
      })
    })
  }

  async checkApplicationEligibility(jobId: number): Promise<ApplicationEligibility> {
    return this.makeRequest<ApplicationEligibility>(`/applications/check-eligibility/${jobId}/`)
  }

  async getApplicationStatistics(): Promise<ApplicationStatistics> {
    return this.makeRequest<ApplicationStatistics>('/applications/statistics/')
  }

  async getScreeningQuestions(): Promise<ScreeningQuestion[]> {
    const response = await this.makeRequest<{ count: number; results: ScreeningQuestion[] }>('/applications/screening-questions/')
    return response.results || []
  }

  // Profile completion methods
  async getProfileCompletionStatus(): Promise<ProfileCompletionStatus> {
    return this.makeRequest<ProfileCompletionStatus>('/profile/completion/')
  }

  async getPersonalInfo(): Promise<PersonalInfo> {
    return this.makeRequest<PersonalInfo>('/profile/personal-info/')
  }

  async createPersonalInfo(data: PersonalInfo): Promise<{ message: string; data: PersonalInfo }> {
    return this.makeRequest('/profile/personal-info/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updatePersonalInfo(data: Partial<PersonalInfo>): Promise<{ message: string; data: PersonalInfo }> {
    return this.makeRequest('/profile/personal-info/', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async getContactInfo(): Promise<ContactInfo> {
    return this.makeRequest<ContactInfo>('/profile/contact-info/')
  }

  async createContactInfo(data: ContactInfo): Promise<{ message: string; data: ContactInfo }> {
    return this.makeRequest('/profile/contact-info/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updateContactInfo(data: Partial<ContactInfo>): Promise<{ message: string; data: ContactInfo }> {
    return this.makeRequest('/profile/contact-info/', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async getProfessionalInfo(): Promise<ProfessionalInfo> {
    return this.makeRequest<ProfessionalInfo>('/profile/professional-info/')
  }

  async createProfessionalInfo(data: ProfessionalInfo): Promise<{ message: string; data: ProfessionalInfo }> {
    return this.makeRequest('/profile/professional-info/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updateProfessionalInfo(data: Partial<ProfessionalInfo>): Promise<{ message: string; data: ProfessionalInfo }> {
    return this.makeRequest('/profile/professional-info/', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async getWorkExperiences(): Promise<WorkExperience[]> {
    const response = await this.makeRequest<{ count: number; results: WorkExperience[] }>('/profile/work-experience/')
    return response.results || []
  }

  async createWorkExperience(data: WorkExperience): Promise<WorkExperience> {
    return this.makeRequest<WorkExperience>('/profile/work-experience/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updateWorkExperience(id: number, data: Partial<WorkExperience>): Promise<WorkExperience> {
    return this.makeRequest<WorkExperience>(`/profile/work-experience/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async deleteWorkExperience(id: number): Promise<void> {
    return this.makeRequest(`/profile/work-experience/${id}/`, {
      method: 'DELETE'
    })
  }

  async getEducation(): Promise<Education[]> {
    const response = await this.makeRequest<{ count: number; results: Education[] }>('/profile/education/')
    return response.results || []
  }

  async createEducation(data: Education): Promise<Education> {
    return this.makeRequest<Education>('/profile/education/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updateEducation(id: number, data: Partial<Education>): Promise<Education> {
    return this.makeRequest<Education>(`/profile/education/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async deleteEducation(id: number): Promise<void> {
    return this.makeRequest(`/profile/education/${id}/`, {
      method: 'DELETE'
    })
  }

  async getSkills(): Promise<Skill[]> {
    const response = await this.makeRequest<{ count: number; results: Skill[] }>('/profile/skills/')
    return response.results || []
  }

  async createSkill(data: Skill): Promise<Skill> {
    return this.makeRequest<Skill>('/profile/skills/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updateSkill(id: number, data: Partial<Skill>): Promise<Skill> {
    return this.makeRequest<Skill>(`/profile/skills/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async deleteSkill(id: number): Promise<void> {
    return this.makeRequest(`/profile/skills/${id}/`, {
      method: 'DELETE'
    })
  }

  async uploadProfileFile(file: File, fileType: string): Promise<{ message: string; file_path: string; file_type: string }> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('file_type', fileType)

    return this.makeRequest<{ message: string; file_path: string; file_type: string }>('/profile/upload/', {
      method: 'POST',
      body: formData,
      headers: {}, // Remove Content-Type to let browser set it for FormData
    })
  }

  // Generic methods for other endpoints
  async get<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data: Record<string, unknown>): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put<T>(endpoint: string, data: Record<string, unknown>): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async patch<T>(endpoint: string, data: Record<string, unknown>): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'DELETE' })
  }

  // Leadership Experience methods
  async createLeadershipExperience(data: Record<string, unknown>): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.makeRequest<{ message: string; data: any }>('/profile/leadership-experience/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getLeadershipExperience(): Promise<any[]> {
    return this.makeRequest<any[]>('/profile/leadership-experience/')
  }

  async updateLeadershipExperience(id: number, data: Record<string, unknown>): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.makeRequest<{ message: string; data: any }>(`/profile/leadership-experience/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteLeadershipExperience(id: number): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/profile/leadership-experience/${id}/`, {
      method: 'DELETE',
    })
  }

  // Certifications methods
  async createCertification(data: Record<string, unknown>): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.makeRequest<{ message: string; data: any }>('/profile/certifications/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getCertifications(): Promise<any[]> {
    return this.makeRequest<any[]>('/profile/certifications/')
  }

  async updateCertification(id: number, data: Record<string, unknown>): Promise<{ message: string; data: Record<string, unknown> }> {
    return this.makeRequest<{ message: string; data: any }>(`/profile/certifications/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteCertification(id: number): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/profile/certifications/${id}/`, {
      method: 'DELETE',
    })
  }

  // Skills methods
  async createSkill(data: Skill): Promise<{ message: string; data: Skill }> {
    return this.makeRequest<{ message: string; data: Skill }>('/profile/skills/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getSkills(): Promise<Skill[]> {
    return this.makeRequest<Skill[]>('/profile/skills/')
  }

  async updateSkill(id: number, data: Skill): Promise<{ message: string; data: Skill }> {
    return this.makeRequest<{ message: string; data: Skill }>(`/profile/skills/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteSkill(id: number): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/profile/skills/${id}/`, {
      method: 'DELETE',
    })
  }

  // Single Job methods
  async getJob(id: number): Promise<Job> {
    return this.makeRequest<Job>(`/jobs/${id}/`)
  }

  async getJobQuestions(jobId: number): Promise<JobQuestion[]> {
    return this.makeRequest<JobQuestion[]>(`/jobs/${jobId}/questions/`)
  }
}

// Export instances
export const apiClient = new ApiClient(API_BASE_URL)
export { TokenManager }

// Utility functions
export const handleApiError = (error: ApiError, customMessage?: string) => {
  console.error('API Error:', error)
  
  // Use custom message if provided
  if (customMessage) {
    toast.error(customMessage)
    return
  }
  
  // Show user-friendly error messages
  if (error.status === 0) {
    // Network errors
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      toast.error('No internet connection. Please check your network.')
    } else {
      toast.error('Network error. Please check your connection and try again.')
    }
  } else if (error.status === 400) {
    const errorMsg = typeof error.details === 'object' 
      ? Object.values(error.details).flat().join(', ')
      : error.message
    toast.error(errorMsg || 'Please check your input and try again.')
  } else if (error.status === 401) {
    toast.error('Your session has expired. Please log in again.')
    // Redirect to login if not already there
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
      const currentUrl = window.location.pathname + window.location.search
      window.location.href = `/login?redirect=${encodeURIComponent(currentUrl)}`
    }
  } else if (error.status === 403) {
    toast.error('You do not have permission to perform this action')
  } else if (error.status === 404) {
    toast.error('The requested resource was not found')
  } else if (error.status === 408) {
    toast.error('Request timeout. Please try again.')
  } else if (error.status === 429) {
    toast.error('Too many requests. Please wait a moment and try again.')
  } else if (error.status >= 500) {
    toast.error('Server temporarily unavailable. Please try again in a few minutes.')
  } else {
    toast.error(error.message || 'An unexpected error occurred. Please try again.')
  }
}

export default apiClient