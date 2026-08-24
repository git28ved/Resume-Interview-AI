# INTERVIEW_AI — Backend Architecture

## Current Request Flow

Client
  ↓
Express Route
  ↓
Controller
  ↓
Service
  ↓
Model
  ↓
MongoDB

## AI Flow

Interview Controller
  ↓
AI Service
  ↓
Gemini
  ↓
Zod Validation
  ↓
MongoDB

## File Processing

Client
  ↓
Multer
  ↓
PDF Parser
  ↓
Resume Text
  ↓
AI Service