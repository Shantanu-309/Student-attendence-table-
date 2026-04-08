# School Student Attendance and Performance Tracker

Spring Boot 3 backend (JPA + **H2** in memory) with a minimalist web UI served from the same app. APIs use **GET** and **POST** only.

## Requirements

- **Java JDK 17+** (required — the site will not open without it)
- **Maven:** not required globally — this project includes the **Maven Wrapper** (`mvnw.cmd`), which downloads Maven the first time you run it.

### Run from Cursor / VS Code (this folder as workspace)

1. **Terminal → Run Task…** → **Run Spring Boot (site at :8080)**  
   Or press **Ctrl+Shift+B** (default build task).

2. When you see **`Started SchoolTrackerApplication`**, open **http://localhost:8080/**

The task uses **cmd** (not your PowerShell script policy) and sets `JAVA_HOME` to `C:\Program Files\Java\jdk-17` only if it is not already set. Change that path in [`.vscode/tasks.json`](.vscode/tasks.json) if your JDK is elsewhere.

**Optional:** With the **Extension Pack for Java** installed, use **Run → Start Debugging (F5)** and pick **Run School Tracker (Spring Boot)**.

### Easiest way (Windows)

1. If you do not have Java yet, install it (PowerShell as Administrator is optional):

   ```powershell
   winget install Microsoft.OpenJDK.17
   ```

   Then **close and reopen** your terminal (or sign out) so `java` is on your PATH.

2. Start the server — use **one** of these (avoids PowerShell “scripts disabled” errors):

   - Double-click **`RUN-SITE.cmd`** (recommended), or  
   - Double-click **`START-SITE.bat`**

   If you use PowerShell and see *running scripts is disabled*, either run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\START-SITE.ps1
   ```

   or allow scripts once for your user:

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

3. Wait until the log shows **`Started SchoolTrackerApplication`**.

4. In your browser open: **http://localhost:8080/**

### If you already have Maven installed

```bash
cd studentproject
mvn spring-boot:run
```

- **App & UI:** http://localhost:8080/
- **H2 console (optional):** http://localhost:8080/h2-console  
  JDBC URL: `jdbc:h2:mem:tracker` · User: `sa` · Password: *(empty)*

## API (Postman)

| Method | Path | Body / notes |
|--------|------|----------------|
| POST | `/students` | `{"name":"...","class":"10","section":"A"}` |
| GET | `/students` | |
| GET | `/students/{id}` | |
| POST | `/attendance` | `{"studentId":1,"date":"2025-03-25","status":"PRESENT"}` or `ABSENT` |
| GET | `/attendance/{studentId}` | |
| GET | `/attendance?date=2025-03-25` | |
| POST | `/performance` | `{"studentId":1,"midMarks":30,"finalMarks":40,"practicalMarks":20}` |
| GET | `/performance/{studentId}` | 404 if no marks yet |
| GET | `/report/{studentId}` | Full report JSON |

## Database notes

- H2 is used so you can develop without MySQL. The `Student` column for class is stored as `student_class` (Java reserved words / portability).
- **Switch to MySQL later:** add `mysql-connector-j`, set `spring.datasource.url`, `username`, and `password`, and remove or profile-switch H2 settings.

## Frontend

Static SPA under `src/main/resources/static/` — HTML, **Tailwind CSS** (Play CDN, no Node build), and ES modules. Page shells and forms use Tailwind utility classes; view templates live in `js/views/` for a simple component-style split.
