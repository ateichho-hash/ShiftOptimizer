## Project Initiation Document (Project Charter)

## Project Name: ShiftOptimizer
## Date: October 28, 2026

## **Students:**
## Ariel Teichholtz ID:328119508
## Avishai Nadav ID:327729422
## Yedidya Yagel ID:322890617
## Yuval Babayov ID:329194062

## Target Environment: Azure DevOps (Agile), GitHub, Docker


## **1. Abstract**
## ShiftOptimizer is a lightweight web application designed to automate and optimize employee shift scheduling. The main goal of the project is to save significant administrative time for managers and eliminate manual scheduling conflicts by matching business staffing requirements with employee availability through a streamlined, AI-assisted interface. The primary target audience includes managers and employees of small local businesses such as restaurants, libraries, and textile shops.

## **2. Background**
## Small businesses frequently struggle with the time-consuming administrative burden of manually organizing weekly employee shifts. This slow process often leads to human error, overlapping schedules, and staffing shortages. This project is intended to solve this operational bottleneck by providing an automated scheduling tool. The project is highly important as it reduces friction in shift management and saves valuable administrative time for business owners.

## **3. Goals and Objectives**
## Goal 1: Develop and deploy a functional, automated, and conflict-free scheduling system.
## - SMART Objective 1.1: Develop a minimum viable product (MVP) featuring an employee availability portal and a manager scheduling dashboard, completing core development within three consecutive 1-week sprints.
## - SMART Objective 1.2: Implement a deterministic constraint-satisfaction scheduling engine using C++ (integrated with a Python backend) to mathematically guarantee accurate, conflict-free shift assignments based on business rules, to be fully integrated and tested by the end of Sprint 2.
## - SMART Objective 1.3: Integrate Google AI Studio models via API to implement a Natural Language Processing (NLP) feature (e.g., a smart input assistant) that translates free-text employee requests (e.g., "I need Thursday evening off") into structured system constraints, to be completed by the end of sprint 3.

## **Goal 2: Establish a robust Agile development and testing lifecycle.**
## - SMART Objective 2.1: Maintain strict Agile tracking in Azure DevOps by organizing all work into an Epic, Feature, and User Story hierarchy, updating task states (Active/Closed) and tracking effort hours daily.
## - SMART Objective 2.2: Achieve a reliable CI/CD and testing pipeline by containerizing the frontend and backend using Docker Compose, and writing 10 automated system integration test cases using Selenium or Playwright before project completion.

## **4. Target Audience**
## - Business Managers (Primary Users): Require a centralized dashboard to define necessary shifts, required roles, and operating hours. They expect the system to automatically generate conflict-free schedules and save them significant administrative time.
## - Employees (Secondary Users): Require an accessible portal to submit their weekly availability and time-off requests. They expect clear visibility of their upcoming shifts and an intuitive interface.

## **5. Project Scope (Requirements)**
## The planned main functionality of the system includes:
## - A manager dashboard for defining shifts, configuring business rules (hard and soft constraints), and reviewing generated schedules.
## - An employee portal for submitting availability and viewing assigned shifts.
## - A core optimization engine written in C++ designed to solve complex scheduling constraints dynamically and efficiently without hallucination or logic overlaps.
## - An AI-assisted UI layer powered by Google AI Studio, designed to parse natural language inputs from users and convert them into structured time-off requests or availability rules.
## - A split architecture featuring a Frontend (e.g., React) and Backend (Python), containerized via Docker and connected to a shared cloud database such as Supabase.
## - Agile management artifacts including User Stories estimated with Fibonacci Story Points, prioritized via MoSCoW, and tracked via custom Azure DevOps queries and dashboards.

## **6. Constraints**
## - Human Resources: The project is limited to a small student development team of 3 to 4 members, with one designated as the Team Leader/Scrum Master and another as the Product Owner.
## - Time Constraints: The core development phase is strictly time-boxed to three 1-week sprints, requiring weekly Scrum meetings and weekly sprint planning and retrospective sessions.
## - Technical Constraints: The project must be managed on Azure DevOps, version-controlled via GitHub branches and Pull Requests, and locally executed using Docker Desktop.
## - Budget Constraints: The team must rely exclusively on free-tier tools, student cloud credits, and open-source frameworks.

## **7. Context Diagram**
## To define system boundaries, the team will collaboratively sketch a Context Diagram to map the central system, external entities (Managers, Employees), input data, and output data flows according to standard academic conventions. Following the initial sketch, the team will use AI diagramming tools (such as PlantUML, Mermaid, or Edraw) via precise prompt engineering to generate the final visual diagram, verifying that the AI's output strictly adheres to required system design rules.