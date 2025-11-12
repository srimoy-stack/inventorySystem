# Inventory Management System

A full-stack Inventory Management System built with **Laravel (backend)** and **React + Vite + TypeScript + TailwindCSS (frontend)**.  

It includes user authentication, product and variant management, pagination, filtering, CSV export, and proper API response handling.

---

## Features

- User authentication & authorization (Laravel Sanctum)
- CRUD operations for products and variants
- Soft delete & restore functionality
- API responses with success & error handling
- CSV export of products
- Responsive frontend with TailwindCSS
- Login, Registration, Dashboard with pagination and filtering

---

## Tech Stack

**Backend:** PHP 8.x, Laravel 9.x, Sanctum, MySQL  
**Frontend:** React 19.x, Vite, TypeScript, TailwindCSS, Axios, React Query, React Router

---

## Folder Structure

inventory-management-system/
├─ inventory-api/ # Laravel backend
├─ inventory-frontend/ # React frontend
├─ README.md
└─ .gitignore

## Installation Guide

You can set up both backend and frontend using a **single script**.

### 1. Clone the repository
```bash
git clonegit@github.com:srimoy-stack/inventorySystem.git
cd InventoryManagementSystem

cd inventory-api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
cd ..
cd inventory-frontend
npm install
cd ..
cd inventory-api
php artisan serve

cd inventory-frontend
npm run dev
