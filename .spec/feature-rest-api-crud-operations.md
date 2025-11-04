# Feature: REST API CRUD Operations (POST, PUT, DELETE)

**Status**: In Progress
**Started**: 2025-11-04
**Completed**: -
**Priority**: High

## Overview
Extend the existing REST API with full CRUD operations by implementing POST (create), PUT (update), and DELETE endpoints. Currently only GET is implemented. Follow the same clean architecture principles and TDD approach.

## Tasks

### Research & Planning
- [ ] Review existing GET implementation structure
  - Status: Pending
  - Notes: Understand current controller, use cases, and repository patterns

### Domain Layer
- [ ] Write tests for create user validation
  - Status: Pending
  - Notes: Test User entity validation for creation
- [ ] Write tests for update user validation
  - Status: Pending
  - Notes: Test User entity validation for updates
- [ ] Extend UserRepository interface with create, update, delete methods
  - Status: Pending
  - Notes: Add new method signatures to domain/repositories/UserRepository.ts

### Application Layer (Use Cases)
- [ ] Write tests for CreateUser use case
  - Status: Pending
  - Notes: Test validation, success, error cases
- [ ] Implement CreateUser use case
  - Status: Pending
  - Notes: Business logic for user creation
- [ ] Write tests for UpdateUser use case
  - Status: Pending
  - Notes: Test user exists, validation, success, not found cases
- [ ] Implement UpdateUser use case
  - Status: Pending
  - Notes: Business logic for user updates
- [ ] Write tests for DeleteUser use case
  - Status: Pending
  - Notes: Test user exists, success, not found cases
- [ ] Implement DeleteUser use case
  - Status: Pending
  - Notes: Business logic for user deletion

### Infrastructure Layer
- [ ] Write tests for InMemoryUserRepository create method
  - Status: Pending
  - Notes: Test ID generation, data storage
- [ ] Implement create method in InMemoryUserRepository
  - Status: Pending
  - Notes: Add user to in-memory storage with auto-incrementing ID
- [ ] Write tests for InMemoryUserRepository update method
  - Status: Pending
  - Notes: Test update existing, not found cases
- [ ] Implement update method in InMemoryUserRepository
  - Status: Pending
  - Notes: Update user in in-memory storage
- [ ] Write tests for InMemoryUserRepository delete method
  - Status: Pending
  - Notes: Test delete existing, not found cases
- [ ] Implement delete method in InMemoryUserRepository
  - Status: Pending
  - Notes: Remove user from in-memory storage

### Presentation Layer
- [ ] Write tests for UserController create method
  - Status: Pending
  - Notes: Test POST endpoint, validation, 201 status
- [ ] Implement UserController create method
  - Status: Pending
  - Notes: Handle POST /api/users
- [ ] Write tests for UserController update method
  - Status: Pending
  - Notes: Test PUT endpoint, validation, 200 status, 404 handling
- [ ] Implement UserController update method
  - Status: Pending
  - Notes: Handle PUT /api/users/:id
- [ ] Write tests for UserController delete method
  - Status: Pending
  - Notes: Test DELETE endpoint, 204 status, 404 handling
- [ ] Implement UserController delete method
  - Status: Pending
  - Notes: Handle DELETE /api/users/:id
- [ ] Update routes with POST, PUT, DELETE endpoints
  - Status: Pending
  - Notes: Add new routes to userRoutes.ts

### Dependency Injection
- [ ] Update DI container with new use cases
  - Status: Pending
  - Notes: Wire CreateUser, UpdateUser, DeleteUser use cases
- [ ] Write tests for updated DI container
  - Status: Pending
  - Notes: Test all use cases are properly injected

### Validation
- [ ] Run clean-architecture-validator
  - Status: Pending
  - Notes: Ensure all new code follows clean architecture
- [ ] Verify 90%+ test coverage maintained
  - Status: Pending
  - Notes: Run test:coverage and verify coverage remains high
- [ ] Manual API testing with curl/Postman
  - Status: Pending
  - Notes: Test all CRUD operations end-to-end
- [ ] Run build and verify no TypeScript errors
  - Status: Pending
  - Notes: npm run build should succeed

## Progress
- Total Tasks: 31
- Completed: 0
- In Progress: 0
- Blocked: 0
- Completion: 0%

## API Endpoints to Implement
- **POST** `/api/users` - Create new user (body: { name, email })
- **PUT** `/api/users/:id` - Update existing user (body: { name?, email? })
- **DELETE** `/api/users/:id` - Delete user

## Expected Response Formats

### POST /api/users
```json
{
  "success": true,
  "data": {
    "id": 6,
    "name": "New User",
    "email": "new@example.com"
  }
}
```

### PUT /api/users/:id
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Updated Name",
    "email": "updated@example.com"
  }
}
```

### DELETE /api/users/:id
```
Status: 204 No Content
```

## Notes
- Follow TDD: Write tests first, then implementation
- Maintain 100% test coverage if possible
- Follow same error handling patterns as GET endpoint
- Use proper HTTP status codes (201, 200, 204, 404, 400, 500)
- Validate input data in domain layer
- Keep dependencies pointing inward (Clean Architecture)

## Related
- Base feature: [REST API with Clean Architecture](feature-rest-api-clean-architecture.md)
- Commit: TBD
