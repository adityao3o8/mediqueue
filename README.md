# 🏥 MediQueue: Automated Hospital Workflow & Orchestration

**MediQueue** is a high-performance, full-stack solution designed to modernize patient intake and clinic queue management. This project serves as a comprehensive demonstration of a modern **CI/CD and DevOps lifecycle**, bridging the gap between local development and scalable cloud production.

## 🚀 Key Technical Pillars

* **Application Stack:** Architected with a **React** frontend for real-time triage, a **Node.js/Express** backend API, and a **PostgreSQL** database for persistent patient state management.
* **Infrastructure as Code (IaC):** Utilizes **Terraform** to provision a secure, serverless AWS environment including an Application Load Balancer (ALB), ECS Fargate clusters, and networking components.
* **Configuration Management:** Integrated **Ansible** playbooks to automate multi-architecture Docker builds, ECR image pushing, and seamless ECS service updates.
* **Local Orchestration & Scaling:** Implemented in **Kubernetes (Minikube)** with a functional **Horizontal Pod Autoscaler (HPA)** that dynamically responds to simulated traffic spikes.

## 🛠 DevOps Workflow

1.  **Develop:** Local feature implementation in VS Code/Cursor.
2.  **Provision:** Terraform builds the AWS VPC, ALB, and ECS infrastructure.
3.  **Automate:** Ansible builds the Docker images and pushes them to AWS ECR.
4.  **Orchestrate:** Kubernetes manages local scaling and health checks.
5.  **Deploy:** Seamless "zero-downtime" updates to the live AWS Fargate environment.

## 📈 Why this beats the standard project

While traditional cloud projects often rely on manual EC2 instance management and simple static sites, **MediQueue** implements:
* **Serverless over Manual:** Leveraging **AWS Fargate** to eliminate server overhead (unlike basic t2.micro setups).
* **Stateful Management:** A live database connection for real-time data persistence.
* **Proactive Scaling:** Automated **Kubernetes HPA** to handle load dynamically, rather than manual service restarts.

---
*Developed by Aditya Singh - B.Tech SRM University (Kattankulathur)*
