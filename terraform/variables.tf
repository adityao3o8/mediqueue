variable "aws_region" {
  description = "AWS region for deployment"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project/application name prefix"
  type        = string
  default     = "hospital-queue"
}

variable "ecs_cluster_name" {
  description = "ECS cluster name"
  type        = string
  default     = "hospital-queue-cluster"
}

variable "frontend_container_name" {
  description = "Frontend container name"
  type        = string
  default     = "hospital-queue-frontend"
}

variable "backend_container_name" {
  description = "Backend container name"
  type        = string
  default     = "hospital-queue-backend"
}

variable "frontend_container_port" {
  description = "Frontend container port"
  type        = number
  default     = 3000
}

variable "backend_container_port" {
  description = "Backend container port"
  type        = number
  default     = 5000
}

variable "frontend_task_cpu" {
  description = "CPU units for frontend task"
  type        = number
  default     = 256
}

variable "frontend_task_memory" {
  description = "Memory (MiB) for frontend task"
  type        = number
  default     = 512
}

variable "backend_task_cpu" {
  description = "CPU units for backend task"
  type        = number
  default     = 256
}

variable "backend_task_memory" {
  description = "Memory (MiB) for backend task"
  type        = number
  default     = 512
}

variable "frontend_desired_count" {
  description = "Desired frontend task count"
  type        = number
  default     = 1
}

variable "backend_desired_count" {
  description = "Desired backend task count"
  type        = number
  default     = 1
}

variable "frontend_image" {
  description = "Frontend ECR image URI"
  type        = string
  default     = "214602741417.dkr.ecr.us-east-1.amazonaws.com/hospital-queue-frontend:latest"
}

variable "backend_image" {
  description = "Backend ECR image URI"
  type        = string
  default     = "214602741417.dkr.ecr.us-east-1.amazonaws.com/hospital-queue-backend:latest"
}

variable "frontend_repository_name" {
  description = "Existing frontend ECR repository name"
  type        = string
  default     = "hospital-queue-frontend"
}

variable "backend_repository_name" {
  description = "Existing backend ECR repository name"
  type        = string
  default     = "hospital-queue-backend"
}

variable "health_check_path_frontend" {
  description = "Frontend target group health check path"
  type        = string
  default     = "/"
}

variable "health_check_path_backend" {
  description = "Backend target group health check path"
  type        = string
  default     = "/health"
}

variable "db_name" {
  description = "PostgreSQL database name"
  type        = string
  default     = "hospital_queue"
}

variable "db_username" {
  description = "PostgreSQL master username"
  type        = string
  default     = "postgres"
}

variable "db_password" {
  description = "PostgreSQL master password"
  type        = string
  sensitive   = true
  default     = "ChangeThisPassword123!"
}

variable "db_port" {
  description = "PostgreSQL port"
  type        = number
  default     = 5432
}

variable "db_instance_class" {
  description = "RDS instance class"
  type        = string
  default     = "db.t3.micro"
}

variable "db_allocated_storage" {
  description = "Allocated storage in GB for PostgreSQL"
  type        = number
  default     = 20
}
