# DataFlow Project Guide

**Developer:** Sean Payne

**Project:** DataFlow – Warehouse Inventory Management Application

**Platform:** React Native / Expo (Android and iOS)

**Backend:** ASP.NET Core Web API / SQL Server

**Course:** IS 5150

**API Build:** Located at the bottom.

## 1. App Access

Android build QR code is docs/android_qr.png
Expo published QR code is docs/expo_build_qr_ios_android.svg

## 2. Application Summary

Purpose

DataFlow is a mobile warehouse inventory management application designed to help warehouse employees manage inventory and operational activities directly from their mobile devices. The application provides an alternative to traditional desktop-based inventory management systems by allowing employees to access important warehouse information while working on the warehouse floor.

Intended Users

The application supports multiple user roles, including employees, managers, and administrators. Employees can access inventory information, search for products, review quantities and storage locations, and perform inventory-related operations. Managers and administrators have additional functionality based on their assigned permissions.

Features

DataFlow includes inventory management, shipment management user authentication, and profile functionality. Users can view inventory records, inspect individual products, update inventory information, and manage incoming shipments. The application communicates with an ASP.NET Core Web API, which handles business logic and retrieves or updates information stored in a SQL Server database.

Technical Overview

The frontend is developed using React Native and Expo with TypeScript. The backend follows a Controller–Logic–Data Access Layer architecture and uses SQL Server stored procedures to perform database operations. The application also uses context providers for authentication and application-wide settings, including theme preferences.

## 3. Navigation Guide

Root Native Stack Navigator
│
├── Login (Unauthenticated)
│
└── MainDrawer (Authenticated)
│
├── MainTabs (Drawer Screen)
│ │
│ ├── HomeTab (Bottom Tab)
│ │ └── HomeStack
│ │ └── DataFlow
│ │
│ ├── InventoryTab (Bottom Tab)
│ │ └── InventoryStack
│ │ ├── Inventory
│ │ ├── InventoryDetails
│ │ └── AddItem
│ │
│ └── ShipmentsTab (Bottom Tab)
│ └── ShipmentsStack
│ └── Shipments
│
├── Profile (Drawer Screen)
├── Settings (Drawer Screen)
│
└── Admin (Drawer Screen (role dependent))
└── AdminStack
├── AdminPanel
└── CreateUser

## 4. Data Operations

Inventory Stored Procedures:
-- GetInventory
-- AddInventoryItem
-- GetInventoryDetails
-- UpdateInventoryItem

Auth Stored Procedures:
-- GetUserByEmail
-- GetUsers
-- CreateUser

Logging Stored Procedures:
-- InsertEventLog

## 5. User Credentials and Roles

The project uses .NET IdentityModel.Tokens.Jwt to pass back and forth between the UI and API.

To validate roles we use Security.Claims to set a role claim for endpoints. Ex: type admin has access to admin panel.

User credentials are hashed and stored in the database
Below are valid users to login with.
export const demoUsers: User[] = [
// Password will == password123 for all demo users
{
id: "1",
firstName: "Sean",
lastName: "Payne",
email: "sean.payne@example.com",
role: "Admin",
},
{
id: "2",
firstName: "Alex",
lastName: "Morgan",
email: "alex.morgan@example.com",
role: "Manager",
},
{
id: "3",
firstName: "Jordan",
lastName: "Taylor",
email: "jordan.taylor@example.com",
role: "Employee",
},
{
id: "4",
firstName: "Casey",
lastName: "Williams",
email: "casey.williams@example.com",
role: "Employee",
},
{
id: "5",
firstName: "Morgan",
lastName: "Davis",
email: "morgan.davis@example.com",
role: "Manager",
},
];

## 6. Project Requirements

-- Note: I usually use POST to perform "GET" requests.

-- At least six interlinked, data-driven screens - POST /api/auth/GetUsers | Located in Admin Panel - POST /api/Inventory/GetInventoryDetails | Inventory Details - POST /api/Inventory/UpdateInventoryItem | Inventory Details - POST /api/Inventory/GetInventory | Inventory Screen - Dashboard runs these endpoints and displays and compact dashboard on the home screen. - POST /api/Shipments/GetShipments | Shipments Screen

-- At least 8 distinct data operations - The endpoints above plus... - POST /api/Inventory/AddInventoryItem | Add Inventory Item screen - POST /api/auth/CreateUser | Create User screen

-- Navigation Structure - DrawerItem - TabNavigator - Params passed for screen title and InventoryDetails - MainLayout is locked behind a isAuth context

-- User Auth - User auth through .NET backend with hashed password storage in DB. - A npm package is used to store token locally for ease of access for authenticated users
@expo-secure-store: ~58.0.4 - There is an AuthContextProvider to give app wide knowledge of who is logged in.

-- Persistence of state across app restart - A npm package is used to store app prefrences. Ex: Theme
@react-native-async-storage/async-storage: 2.2.0

-- Use of native capabilities - Not entirely needed for this app, but if I had more time I'd make a barcode scanner.

-- Consumption of a least one third party API - This is intended to be a interally hosted service

-- Inclusion of other npm packages - Lucide React for app wide icons
lucide-react-native: ^1.52.0 - SVG transform was used in development for some better UI
react-native-svg-transformer: ^1.5.3

-- Input validation, error handling, and loading states - All inputs fields have validation on required fields and accepted input. - All forms handle frontend validation errors and fetch any backend errors from the stored procedure using return codes and messages. - All transition API calls are paired with loading symbols. Ex: From login to dashboard.

-- Adaptive interface - Screens use safe-area-context for the MainLayout.

## Running the backend API Locally

## Running the Backend API Locally

The DataFlow backend is built using ASP.NET Core Web API and targets **.NET 9.0**. It uses SQL Server for database operations and JWT Bearer authentication for securing API endpoints.

### 1. Prerequisites

Install the following software before running the API:

- **.NET 9 SDK:** Required to build and run the backend.
  - Download: https://dotnet.microsoft.com/download/dotnet/9.0
- **SQL Server:** Required to host the DataFlow database.
  - SQL Server Developer Edition or SQL Server Express can be used. -- ONLY FOR DB
- **SQL Server Management Studio (SSMS):** Recommended for managing the database and executing stored procedures.
  - Download: https://learn.microsoft.com/en-us/ssms/install/install -- ONLY FOR DB

### 2. Obtain the Project

Clone the DataFlow repository and navigate to the backend API directory.

```bash
git clone https://github.com/mrsean8615/DataFlow
cd DataFlow/backend/DataFlow.Api
```

### 3. Configure the Database Connection

The API requires a SQL Server connection string to communicate with the DataFlow database.

Configure the connection string in the application's configuration or through .NET User Secrets.

Example connection string:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=DataFlow;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

Update the server name and authentication settings to match your local SQL Server installation.

If the application uses a different connection string key, use the key specified in its configuration code.

### 4. Configure Application Secrets

The API requires configuration for JWT authentication and other sensitive settings.

Use .NET User Secrets to configure these values locally rather than committing sensitive information to source control.

From the `DataFlow.Api` directory, run:

```bash
dotnet user-secrets init
```

Add the required settings using the configuration keys expected by the application. For example:

```bash
dotnet user-secrets set "Jwt:Key" "YOUR_LOCAL_SECRET_KEY"
dotnet user-secrets set "Jwt:Issuer" "YOUR_ISSUER"
dotnet user-secrets set "Jwt:Audience" "YOUR_AUDIENCE"
```

The JWT settings must match the configuration expected by the API.

### 6. Restore Dependencies

From the DataFlow.Api directory, restore the NuGet packages referenced in DataFlow.Api.csproj.

```bash
dotnet restore
```

The project uses the following primary packages:

Microsoft.AspNetCore.Authentication.JwtBearer – JWT authentication.

Microsoft.AspNetCore.OpenApi – OpenAPI documentation support.

Microsoft.EntityFrameworkCore.Design – Entity Framework Core design-time tools.

Microsoft.EntityFrameworkCore.SqlServer – SQL Server provider.

System.IdentityModel.Tokens.Jwt – JWT token creation and handling.

### 7. Run the API

Start the backend using:

```bash
dotnet run
```

### 8. Database

Obviously this setup doesn't include the Database. The config will still at least get responses from the API.
If you'd like a run down of the DB let me know.
