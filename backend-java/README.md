# VPA Internal Request Management System
## Java Spring Boot Enterprise Backend Service Documentation

This directory contains the production-ready Java Spring Boot REST API code designed to serve the **VPA Internal Request Management System**. It features robust state machinery, JWT authorization, BCrypt password hashing, and MySQL integration.

---

## 🛠️ Tech Stack & Dependencies

The backend utilizes:
*   **Java 17 (or newer)**
*   **Spring Boot 3.2.x** (Web, Security, JPA Data, Validation)
*   **MySQL Database** (Schema and seeding scripts provided)
*   **Lombok** (Boilerplate generation)
*   **jjwt** (JSON Web Token generation and validation)
*   **BCrypt** (Password hashing)

### Maven `pom.xml` Core Configurations
```xml
<dependencies>
    <!-- Spring Boot Starters -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>

    <!-- MySQL & Database -->
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
        <scope>runtime</scope>
    </dependency>

    <!-- Security JWT Libraries -->
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-api</artifactId>
        <version>0.11.5</version>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-impl</artifactId>
        <version>0.11.5</version>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-jackson</artifactId>
        <version>0.11.5</version>
        <scope>runtime</scope>
    </dependency>

    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
</dependencies>
```

---

## 🏗️ Directory & Package Structure

The classes are organized as follows:
```text
com.vpa.requestmgr/
├── VpaRequestManagerApplication.java    # Spring Boot Bootstrap Entry Point
├── model/
│   ├── User.java                       # Represents Employees & Admins
│   ├── RequestItem.java                # Core Request Details with Category, Status, Priority
│   ├── RequestComment.java             # Discussion Comments on Requests
│   ├── RequestTimelineItem.java        # State Change Chronology Logs
│   ├── Category.java                   # Supported Request Categories
│   ├── AuditLog.java                   # System Activities logs
│   └── UserSession.java                # Active login audits
├── repository/
│   ├── UserRepository.java
│   ├── RequestRepository.java
│   ├── CommentRepository.java
│   ├── TimelineRepository.java
│   ├── CategoryRepository.java
│   ├── AuditLogRepository.java
│   └── SessionRepository.java
├── security/
│   ├── JwtTokenProvider.java           # JWT Generator & Decoder Utility
│   ├── JwtAuthenticationFilter.java    # Request Interceptor for Bearer Tokens
│   ├── WebSecurityConfig.java          # SecurityFilterChain setup, BCrypt, Stateless JWT
│   └── UserDetailsServiceImpl.java     # Loads user records by email
└── controller/
    ├── AuthController.java             # Sign In, Out, Session updates, Password changes
    ├── EmployeeController.java         # Admin-only Employee Profiles CRUD & activations
    ├── CategoryController.java         # Request categories management
    └── RequestController.java          # Core Requests submissions, timelines & comment logs
```

---

## 🔒 Security Architectures

1.  **Stateful Session Terminations & JWT Interceptors**
    Requests to `/api/*` (except `/api/auth/login`) require an `Authorization` header containing a valid Bearer JWT. The `JwtAuthenticationFilter` intercepts requests, parses the token, queries the active session cache, validates credentials, and injects the `UsernamePasswordAuthenticationToken` context.

2.  **Spring Security Configuration**
    ```java
    @Configuration
    @EnableWebSecurity
    @EnableMethodSecurity
    public class WebSecurityConfig {
        @Bean
        public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
            http
                .csrf(csrf -> csrf.disable()) // Stateless JWT setup
                .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/api/auth/login").permitAll()
                    .requestMatchers("/api/employees/**").hasRole("ADMIN")
                    .requestMatchers("/api/categories/**").hasRole("ADMIN")
                    .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter(), UsernamePasswordAuthenticationFilter.class);
            return http.build();
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
            return new BCryptPasswordEncoder(12); // Strength 12 BCrypt hashing
        }
    }
    ```

3.  **Active Sessions Controls**
    When a user logs in, a session item is generated in the `sessions` table. Admins can view active sessions via `/api/sessions` and terminate any session (`POST /api/sessions/{id}/force-logout`). The backend security validation filter checks the active session status in the database during every request. If marked `Terminated`, it issues a HTTP 403 Forbidden, forcing an immediate client-side logout.

---

## 🚀 Setup & Execution Guide

1.  **Deploy MySQL Database**
    Run the provided `/backend-java/schema.sql` script on your MySQL instance. This initializes the schema (`vpa_request_db`), defines indexed keys, and seeds default profiles:
    *   **Admin Access**: `admin@vpa.com` (password: `admin123`)
    *   **Employee Access**: `employee@vpa.com` (password: `emp123`)

2.  **Configure Properties**
    Set up the database connection and JWT secret key in `src/main/resources/application.properties`:
    ```properties
    spring.datasource.url=jdbc:mysql://localhost:3306/vpa_request_db?useSSL=false&serverTimezone=UTC
    spring.datasource.username=root
    spring.datasource.password=YOUR_MYSQL_PASSWORD

    spring.jpa.hibernate.ddl-auto=validate
    spring.jpa.show-sql=true

    # Secret key (Base64 encoded string, minimum 256 bits)
    vpa.jwt.secret=ZXN0YWJsaXNoLWEtc2VjdXJlLWVudGVycHJpc2UtanZ0LXNlY3JldC1rZXktY29tcGxpYW50LXdpdGgtMjU2LWJpdHM=
    vpa.jwt.expiration-ms=14400000
    ```

3.  **Build and Run**
    Execute the following Maven commands to build and run the Spring Boot service:
    ```bash
    mvn clean package
    java -jar target/requestmgr-0.0.1-SNAPSHOT.jar
    ```
    The server will boot and listen on port `8080` (or whichever port is defined).
