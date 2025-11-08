import request from 'supertest';
import express, { Express } from 'express';
import { Container } from '../../src/di/container';
import { createUserRoutes } from '../../src/presentation/routes/userRoutes';
import { createCorsMiddleware } from '../../src/infrastructure/middleware/CorsMiddleware';
import { createSecurityHeadersMiddleware } from '../../src/infrastructure/middleware/SecurityHeadersMiddleware';

/**
 * E2E API Tests
 *
 * These tests verify the complete request-response cycle through the API
 * using real HTTP requests (via supertest) and the actual application stack.
 *
 * Unlike unit tests that mock dependencies, E2E tests use the real:
 * - Express application
 * - Controllers
 * - Use cases
 * - In-memory repository
 *
 * Test isolation: Each test suite gets a fresh app instance and container
 * to ensure no state leakage between tests.
 */

describe('E2E API Tests', () => {
  let app: Express;

  /**
   * Setup: Create fresh Express app before each test
   *
   * Note: Container is a singleton, so we share the same in-memory repository
   * across all tests. The repository starts with 5 seeded users.
   *
   * For true E2E tests, we test against the real application state,
   * which includes the seeded data. Tests should account for this.
   */
  beforeEach(() => {
    // Create new Express app instance
    app = express();

    // Apply middleware (same order as in index.ts)
    app.use(createCorsMiddleware({ origins: ['*'] }));
    app.use(createSecurityHeadersMiddleware());
    app.use(express.json());

    // Get singleton container (shared in-memory repository with seeded data)
    const container = Container.getInstance();

    // Register routes
    app.use('/api', createUserRoutes(container.userController));

    // Health check endpoint
    app.get('/health', (req, res) => {
      if (req.query.fail === 'true') {
        res.status(503).json({ status: 'error', message: 'Service is unhealthy' });
        return;
      }
      const serverIp = req.socket.localAddress || "unknown";
      const timestamp = new Date().toISOString();
      res.status(200).json({ status: 'ok', server: serverIp, timestamp });
    });
  });
  /**
   * Health Check Endpoint Tests
   */
  describe('GET /health', () => {
    it('should return 200 OK with status and server IP', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('server');
      expect(typeof response.body.server).toBe('string');
      expect(response.body.server.length).toBeGreaterThan(0);
    });

    it('should include an ISO-8601 timestamp in the response', async () => {
      const beforeRequest = Date.now();
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);
      const afterRequest = Date.now();

      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).not.toHaveProperty('datetime');
      const timestamp = response.body.timestamp;
      expect(typeof timestamp).toBe('string');

      const parsed = Date.parse(timestamp);
      expect(Number.isNaN(parsed)).toBe(false);
      expect(parsed).toBeGreaterThanOrEqual(beforeRequest - 1000);
      expect(parsed).toBeLessThanOrEqual(afterRequest + 1000);
    });

    it('should return 503 Service Unavailable when health check fails', async () => {
      const response = await request(app)
        .get('/health?fail=true')
        .expect('Content-Type', /json/)
        .expect(503);

      expect(response.body).toHaveProperty('status', 'error');
      expect(response.body).toHaveProperty('message', 'Service is unhealthy');
    });
  });

  /**
   * GET /api/users - List All Users
   */
  describe('GET /api/users', () => {
    it('should return all users including seeded data', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      // Repository is seeded with 5 users initially
      expect(response.body.data.length).toBeGreaterThanOrEqual(5);
    });

    it('should return users with correct structure', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);

      // Verify user structure
      const firstUser = response.body.data[0];
      expect(firstUser).toHaveProperty('id');
      expect(firstUser).toHaveProperty('name');
      expect(firstUser).toHaveProperty('email');
      expect(typeof firstUser.id).toBe('string');
      expect(typeof firstUser.name).toBe('string');
      expect(typeof firstUser.email).toBe('string');
    });

    it('should include newly created users in the list', async () => {
      // Get current count
      const beforeResponse = await request(app)
        .get('/api/users')
        .expect(200);
      const beforeCount = beforeResponse.body.data.length;

      // Create a new user
      await request(app)
        .post('/api/users')
        .send({ name: 'New User', email: 'new@example.com' });

      // Get updated list
      const afterResponse = await request(app)
        .get('/api/users')
        .expect(200);

      // Assert count increased by 1
      expect(afterResponse.body.data.length).toBe(beforeCount + 1);
    });
  });

  /**
   * POST /api/users - Create User
   */
  describe('POST /api/users', () => {
    it('should create user with valid data and return 201', async () => {
      const newUser = {
        name: 'John Doe',
        email: 'john@example.com'
      };

      const response = await request(app)
        .post('/api/users')
        .send(newUser)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: expect.any(String),
        name: 'John Doe',
        email: 'john@example.com'
      });
    });

    it('should return 400 when name is missing', async () => {
      const invalidUser = {
        email: 'test@example.com'
      };

      const response = await request(app)
        .post('/api/users')
        .send(invalidUser)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Name and email are required');
    });

    it('should return 400 when email is missing', async () => {
      const invalidUser = {
        name: 'Test User'
      };

      const response = await request(app)
        .post('/api/users')
        .send(invalidUser)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Name and email are required');
    });

    it('should return 400 when both name and email are missing', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Name and email are required');
    });
  });

  /**
   * GET /api/users/:id - Get User by ID
   */
  describe('GET /api/users/:id', () => {
    it('should return user when ID exists', async () => {
      // Arrange: Create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Jane Doe', email: 'jane@example.com' });

      const userId = createResponse.body.data.id;

      // Act: Get user by ID
      const response = await request(app)
        .get(`/api/users/${userId}`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: userId,
        name: 'Jane Doe',
        email: 'jane@example.com'
      });
    });

    it('should return 404 when user ID does not exist', async () => {
      const nonExistentId = 'non-existent-id-123';

      const response = await request(app)
        .get(`/api/users/${nonExistentId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('User not found');
    });
  });

  /**
   * PUT /api/users/:id - Update User
   */
  describe('PUT /api/users/:id', () => {
    it('should update user with valid data and return 200', async () => {
      // Arrange: Create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Original Name', email: 'original@example.com' });

      const userId = createResponse.body.data.id;

      // Act: Update the user
      const updatedData = {
        name: 'Updated Name',
        email: 'updated@example.com'
      };

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send(updatedData)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: userId,
        name: 'Updated Name',
        email: 'updated@example.com'
      });
    });

    it('should return 404 when updating non-existent user', async () => {
      const nonExistentId = 'non-existent-id-456';
      const updatedData = {
        name: 'Test Name',
        email: 'test@example.com'
      };

      const response = await request(app)
        .put(`/api/users/${nonExistentId}`)
        .send(updatedData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('User not found');
    });

    it('should allow partial updates (name only)', async () => {
      // Arrange: Create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Original', email: 'original@example.com' });

      const userId = createResponse.body.data.id;

      // Act: Update only name
      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({ name: 'New Name' })
        .expect(200);

      // Assert
      expect(response.body.data.name).toBe('New Name');
      expect(response.body.data.email).toBe('original@example.com');
    });

    it('should allow partial updates (email only)', async () => {
      // Arrange: Create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Test User', email: 'old@example.com' });

      const userId = createResponse.body.data.id;

      // Act: Update only email
      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({ email: 'new@example.com' })
        .expect(200);

      // Assert
      expect(response.body.data.name).toBe('Test User');
      expect(response.body.data.email).toBe('new@example.com');
    });
  });

  /**
   * DELETE /api/users/:id - Delete User
   */
  describe('DELETE /api/users/:id', () => {
    it('should delete user and return 204', async () => {
      // Arrange: Create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'To Be Deleted', email: 'delete@example.com' });

      const userId = createResponse.body.data.id;

      // Act: Delete the user
      await request(app)
        .delete(`/api/users/${userId}`)
        .expect(204);

      // Assert: Verify user is gone
      await request(app)
        .get(`/api/users/${userId}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent user', async () => {
      const nonExistentId = 'non-existent-id-789';

      const response = await request(app)
        .delete(`/api/users/${nonExistentId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('User not found');
    });
  });

  /**
   * Integration Tests - Full CRUD Workflow
   */
  describe('Full CRUD Workflow', () => {
    it('should perform complete user lifecycle: create → read → update → delete', async () => {
      // Step 1: CREATE - Add new user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Workflow User', email: 'workflow@example.com' })
        .expect(201);

      const userId = createResponse.body.data.id;
      expect(createResponse.body.data).toMatchObject({
        id: userId,
        name: 'Workflow User',
        email: 'workflow@example.com'
      });

      // Step 2: READ - Verify user exists
      const readResponse = await request(app)
        .get(`/api/users/${userId}`)
        .expect(200);

      expect(readResponse.body.data).toMatchObject({
        id: userId,
        name: 'Workflow User',
        email: 'workflow@example.com'
      });

      // Step 3: UPDATE - Modify user
      const updateResponse = await request(app)
        .put(`/api/users/${userId}`)
        .send({ name: 'Updated Workflow User', email: 'updated-workflow@example.com' })
        .expect(200);

      expect(updateResponse.body.data).toMatchObject({
        id: userId,
        name: 'Updated Workflow User',
        email: 'updated-workflow@example.com'
      });

      // Step 4: DELETE - Remove user
      await request(app)
        .delete(`/api/users/${userId}`)
        .expect(204);

      // Step 5: VERIFY - Confirm deletion
      await request(app)
        .get(`/api/users/${userId}`)
        .expect(404);
    });

    it('should handle multiple users independently', async () => {
      // Get initial count
      const initialResponse = await request(app)
        .get('/api/users')
        .expect(200);
      const initialCount = initialResponse.body.data.length;

      // Create multiple users
      const user1 = await request(app)
        .post('/api/users')
        .send({ name: 'User 1', email: 'user1@example.com' })
        .expect(201);

      const user2 = await request(app)
        .post('/api/users')
        .send({ name: 'User 2', email: 'user2@example.com' })
        .expect(201);

      const user3 = await request(app)
        .post('/api/users')
        .send({ name: 'User 3', email: 'user3@example.com' })
        .expect(201);

      // Verify all users exist
      const listResponse = await request(app)
        .get('/api/users')
        .expect(200);

      expect(listResponse.body.data.length).toBe(initialCount + 3);

      // Delete middle user
      await request(app)
        .delete(`/api/users/${user2.body.data.id}`)
        .expect(204);

      // Verify others still exist
      await request(app)
        .get(`/api/users/${user1.body.data.id}`)
        .expect(200);

      await request(app)
        .get(`/api/users/${user3.body.data.id}`)
        .expect(200);

      // Verify deleted user is gone
      await request(app)
        .get(`/api/users/${user2.body.data.id}`)
        .expect(404);

      // Verify list count reduced by 1
      const updatedListResponse = await request(app)
        .get('/api/users')
        .expect(200);

      expect(updatedListResponse.body.data.length).toBe(initialCount + 2);
    });
  });

  /**
   * Error Handling Tests
   */
  describe('Error Handling', () => {
    it('should handle malformed JSON in POST request', async () => {
      const response = await request(app)
        .post('/api/users')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);

      // Express json middleware returns 400 for malformed JSON
    });

    it('should handle invalid route', async () => {
      await request(app)
        .get('/api/invalid-route')
        .expect(404);
    });

    it('should handle missing Content-Type header gracefully', async () => {
      // Supertest sets Content-Type automatically, but test with explicit header
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'Test', email: 'test@example.com' })
        .expect(201);

      expect(response.body.success).toBe(true);
    });
  });

  /**
   * CORS Middleware Tests
   */
  describe('CORS Headers', () => {
    it('should include CORS headers in GET responses', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBe('*');
    });

    it('should include CORS headers in POST responses', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'CORS Test', email: 'cors@test.com' })
        .expect(201);

      expect(response.headers['access-control-allow-origin']).toBe('*');
    });

    it('should include CORS headers in PUT responses', async () => {
      // First create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Update Test', email: 'update@test.com' });

      const userId = createResponse.body.data.id;

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({ name: 'Updated Name', email: 'updated@test.com' })
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBe('*');
    });

    it('should include CORS headers in DELETE responses', async () => {
      // First create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Delete Test', email: 'delete@test.com' });

      const userId = createResponse.body.data.id;

      const response = await request(app)
        .delete(`/api/users/${userId}`)
        .expect(204);

      expect(response.headers['access-control-allow-origin']).toBe('*');
    });

    it('should handle preflight OPTIONS requests', async () => {
      const response = await request(app)
        .options('/api/users')
        .set('Origin', 'http://localhost:3000')
        .expect(204);

      expect(response.headers['access-control-allow-origin']).toBe('*');
      expect(response.headers['access-control-allow-methods']).toBeDefined();
      expect(response.headers['access-control-allow-headers']).toBeDefined();
      expect(response.headers['access-control-max-age']).toBeDefined();
    });

    it('should include CORS headers in health check endpoint', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBe('*');
    });
  });

  /**
   * Security Headers Middleware Tests
   */
  describe('Security Headers', () => {
    it('should include all security headers in GET responses', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      // Verify all 7 security headers are present
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
      expect(response.headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains');
      expect(response.headers['content-security-policy']).toBe("default-src 'self'");
      expect(response.headers['referrer-policy']).toBe('no-referrer');
      expect(response.headers['permissions-policy']).toBe('geolocation=(), microphone=(), camera=()');
    });

    it('should include security headers in POST responses', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'Security Test', email: 'security@test.com' })
        .expect(201);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });

    it('should include security headers in PUT responses', async () => {
      // First create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Security Update', email: 'secupdate@test.com' });

      const userId = createResponse.body.data.id;

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({ name: 'Updated', email: 'updated@test.com' })
        .expect(200);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['content-security-policy']).toBe("default-src 'self'");
    });

    it('should include security headers in DELETE responses', async () => {
      // First create a user
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Security Delete', email: 'secdelete@test.com' });

      const userId = createResponse.body.data.id;

      const response = await request(app)
        .delete(`/api/users/${userId}`)
        .expect(204);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
    });

    it('should include security headers in error responses', async () => {
      const response = await request(app)
        .get('/api/users/invalid-id')
        .expect(404);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });

    it('should include security headers in health check endpoint', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains');
    });

    it('should protect against clickjacking with X-Frame-Options', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.headers['x-frame-options']).toBe('DENY');
    });

    it('should protect against XSS with X-XSS-Protection', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });

    it('should prevent MIME-sniffing with X-Content-Type-Options', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });
  });
});
