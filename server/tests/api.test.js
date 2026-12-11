import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { UPLOADS_DIR } from '../utils/fileHelper.js';

// Minimal valid 1x1 PNG bytes
const SAMPLE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

function extractSessionCookie(res) {
  const setCookie = res.headers.get('set-cookie');
  if (!setCookie) return '';
  return setCookie.split(';')[0];
}

describe('BLOGSPACE Full-Stack API Integration Tests', () => {
  let mongod;
  let server;
  let baseUrl;

  let cookieUserA = '';
  let userAId = '';
  let cookieUserB = '';
  let userBId = '';
  let cookieUserC = '';
  let createdBlogId = '';
  let secondBlogId = '';
  let commentByBId = '';
  let secondCommentByBId = '';
  let uploadedCoverPath = '';
  let uploadedAvatarPath = '';

  before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret_blogspace_integration_2026';
    process.env.NODE_ENV = 'test';
    process.env.CLIENT_URL = 'http://localhost:5173';

    mongod = await MongoMemoryServer.create({
      instance: { launchTimeout: 30000 },
    });
    await mongoose.connect(mongod.getUri());

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    for (const filePath of [uploadedCoverPath, uploadedAvatarPath]) {
      if (filePath) {
        const target = path.join(UPLOADS_DIR, path.basename(filePath));
        if (fs.existsSync(target)) fs.unlinkSync(target);
      }
    }
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test('1. Health check endpoint responds cleanly', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  });

  test('2. Registration creates user, hashes password, uploads avatar, and rejects duplicates', async () => {
    const form = new FormData();
    form.append('fullName', 'Maya Lin');
    form.append('username', 'mayalin');
    form.append('email', 'maya@blogspace.dev');
    form.append('password', 'secret123');
    form.append('confirmPassword', 'secret123');
    form.append('profileImage', new Blob([SAMPLE_PNG], { type: 'image/png' }), 'avatar.png');

    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.username, 'mayalin');
    assert.equal(data.user.password, undefined);
    assert.ok(data.user.profileImage.startsWith('/uploads/'));
    cookieUserA = extractSessionCookie(res);
    userAId = data.user._id;
    uploadedAvatarPath = data.user.profileImage;
    assert.ok(cookieUserA.startsWith('token='));

    // Cleanup uploaded avatar after verifying static route
    const avatarRes = await fetch(`${baseUrl}${data.user.profileImage}`);
    assert.equal(avatarRes.status, 200);

    // Duplicate email rejected
    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Duplicate Maya',
        username: 'maya2',
        email: 'maya@blogspace.dev',
        password: 'secret123',
        confirmPassword: 'secret123',
      }),
    });
    assert.equal(dupRes.status, 409);

    // Invalid file type rejected
    const badFileForm = new FormData();
    badFileForm.append('fullName', 'Bad File');
    badFileForm.append('username', 'badfile');
    badFileForm.append('email', 'badfile@blogspace.dev');
    badFileForm.append('password', 'secret123');
    badFileForm.append('profileImage', new Blob(['not an image'], { type: 'text/plain' }), 'evil.txt');
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      body: badFileForm,
    });
    assert.equal(badRes.status, 400);

    // Register User B and User C for authorization & comment tests
    const resB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Liam Carter',
        username: 'liamc',
        email: 'liam@blogspace.dev',
        password: 'password123',
      }),
    });
    assert.equal(resB.status, 201);
    cookieUserB = extractSessionCookie(resB);
    userBId = (await resB.json()).user._id;

    const resC = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Nora Patel',
        username: 'norap',
        email: 'nora@blogspace.dev',
        password: 'password123',
      }),
    });
    assert.equal(resC.status, 201);
    cookieUserC = extractSessionCookie(resC);
  });

  test('3. Login supports both email and username, persists session, and logout clears cookie', async () => {
    // Unauthenticated /me fails
    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    // Login via username
    const loginUserRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'mayalin', password: 'secret123' }),
    });
    assert.equal(loginUserRes.status, 200);
    const cookieFromUsername = extractSessionCookie(loginUserRes);

    // Session persists on /api/auth/me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieFromUsername },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.email, 'maya@blogspace.dev');

    // Wrong password rejected
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'maya@blogspace.dev', password: 'wrong' }),
    });
    assert.equal(badLogin.status, 401);

    // Logout clears cookie
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieFromUsername },
    });
    assert.equal(logoutRes.status, 200);
    assert.match(logoutRes.headers.get('set-cookie') || '', /token=;/);
  });

  test('4. Protected blog creation requires auth, uploads cover image, and sanitizes HTML', async () => {
    const unauthCreate = await fetch(`${baseUrl}/api/blogs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', description: 'Short desc long enough', content: '<p>Body content long enough here.</p>' }),
    });
    assert.equal(unauthCreate.status, 401);

    const form = new FormData();
    form.append('title', 'Designing Resilient MERN Architectures');
    form.append('description', 'A practical guide to clean REST APIs, MongoDB indexing, and modern React architecture.');
    form.append(
      'content',
      '<h2>Architecture Matters</h2><p>Clean separation between controllers and models keeps code maintainable.</p><script>alert("xss")</script>'
    );
    form.append('category', 'Engineering');
    form.append('tags', 'mern, architecture, mongodb');
    form.append('featured', 'true');
    form.append('coverImage', new Blob([SAMPLE_PNG], { type: 'image/png' }), 'cover.png');

    const res = await fetch(`${baseUrl}/api/blogs`, {
      method: 'POST',
      headers: { Cookie: cookieUserA },
      body: form,
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    createdBlogId = data.blog._id;
    uploadedCoverPath = data.blog.coverImage;

    assert.ok(uploadedCoverPath.startsWith('/uploads/'));
    assert.ok(!data.blog.content.includes('<script>'));
    assert.ok(data.blog.content.includes('<h2>Architecture Matters</h2>'));
    assert.deepEqual(data.blog.tags, ['mern', 'architecture', 'mongodb']);

    // Create a second related blog by User B
    const res2 = await fetch(`${baseUrl}/api/blogs`, {
      method: 'POST',
      headers: { Cookie: cookieUserB, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Editorial Typography Systems',
        description: 'Choosing serif and sans pairings for readable long-form blogs.',
        content: '<p>Great typography turns a dense article into an inviting reading experience.</p>',
        category: 'Engineering',
        tags: 'typography, design, mern',
      }),
    });
    assert.equal(res2.status, 201);
    secondBlogId = (await res2.json()).blog._id;
  });

  test('5. Fetching blogs, search across content & author name, and blog details with related posts', async () => {
    // Homepage pagination
    const listRes = await fetch(`${baseUrl}/api/blogs?page=1&limit=1`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.blogs.length, 1);
    assert.equal(listData.pagination.total, 2);
    assert.equal(listData.pagination.hasMore, true);

    // Search by author full name ("Maya Lin")
    const searchAuthorRes = await fetch(`${baseUrl}/api/blogs/search?q=Maya%20Lin`);
    assert.equal(searchAuthorRes.status, 200);
    const searchAuthorData = await searchAuthorRes.json();
    assert.equal(searchAuthorData.blogs.length, 1);
    assert.equal(searchAuthorData.blogs[0]._id, createdBlogId);

    // Search by tag ("typography")
    const searchTagRes = await fetch(`${baseUrl}/api/blogs/search?q=typography`);
    assert.equal(searchTagRes.status, 200);
    const searchTagData = await searchTagRes.json();
    assert.equal(searchTagData.blogs.length, 1);
    assert.equal(searchTagData.blogs[0]._id, secondBlogId);

    // Blog details increments views & returns related posts
    const detailRes = await fetch(`${baseUrl}/api/blogs/${createdBlogId}`);
    assert.equal(detailRes.status, 200);
    const detailData = await detailRes.json();
    assert.equal(detailData.blog.views, 1);
    assert.equal(detailData.blog.author.email, undefined);
    assert.equal(detailData.relatedPosts.length, 1);
    assert.equal(detailData.relatedPosts[0]._id, secondBlogId);
  });

  test('6. Ownership enforcement on edit & comment moderation', async () => {
    // User B cannot edit User A's blog
    const forbiddenEdit = await fetch(`${baseUrl}/api/blogs/${createdBlogId}`, {
      method: 'PUT',
      headers: { Cookie: cookieUserB, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Hijacked Title',
        description: 'Unauthorized attempt to overwrite post',
        content: '<p>Unauthorized attempt to overwrite post content.</p>',
      }),
    });
    assert.equal(forbiddenEdit.status, 403);

    // User A can edit own blog
    const ownerEdit = await fetch(`${baseUrl}/api/blogs/${createdBlogId}`, {
      method: 'PUT',
      headers: { Cookie: cookieUserA, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Designing Resilient MERN Architectures (Updated)',
        description: 'Updated guide to clean REST APIs, MongoDB indexing, and modern React.',
        content: '<p>Updated article content with sufficient length for validation.</p>',
        category: 'Engineering',
        tags: 'mern, express',
      }),
    });
    assert.equal(ownerEdit.status, 200);
    const updatedBody = await ownerEdit.json();
    assert.equal(updatedBody.blog.title, 'Designing Resilient MERN Architectures (Updated)');

    // User B adds two comments on User A's blog
    const c1 = await fetch(`${baseUrl}/api/comments`, {
      method: 'POST',
      headers: { Cookie: cookieUserB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ blogId: createdBlogId, text: 'Great breakdown!' }),
    });
    assert.equal(c1.status, 201);
    commentByBId = (await c1.json()).comment._id;

    const c2 = await fetch(`${baseUrl}/api/comments`, {
      method: 'POST',
      headers: { Cookie: cookieUserB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ blogId: createdBlogId, text: 'Second comment for moderation test.' }),
    });
    assert.equal(c2.status, 201);
    secondCommentByBId = (await c2.json()).comment._id;

    // User C cannot delete User B's comment
    const forbiddenCommentDel = await fetch(`${baseUrl}/api/comments/${commentByBId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieUserC },
    });
    assert.equal(forbiddenCommentDel.status, 403);

    // User B deletes own first comment
    const ownerCommentDel = await fetch(`${baseUrl}/api/comments/${commentByBId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieUserB },
    });
    assert.equal(ownerCommentDel.status, 200);

    // Blog owner (User A) moderates User B's second comment
    const blogOwnerModerate = await fetch(`${baseUrl}/api/comments/${secondCommentByBId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieUserA },
    });
    assert.equal(blogOwnerModerate.status, 200);
  });

  test('7. Profile update, public privacy (no email exposed), My Blogs, and cascading blog deletion', async () => {
    const profileUpdate = await fetch(`${baseUrl}/api/users/profile`, {
      method: 'PUT',
      headers: { Cookie: cookieUserA, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Maya Lin-Chen',
        username: 'mayalin',
        bio: 'Systems engineer and technical writer.',
      }),
    });
    assert.equal(profileUpdate.status, 200);
    const updatedUser = (await profileUpdate.json()).user;
    assert.equal(updatedUser.fullName, 'Maya Lin-Chen');

    // Public profile never exposes email
    const publicProf = await fetch(`${baseUrl}/api/users/public/mayalin`);
    assert.equal(publicProf.status, 200);
    const publicData = await publicProf.json();
    assert.equal(publicData.user.email, undefined);
    assert.equal(publicData.user.password, undefined);
    assert.equal(publicData.totalBlogs, 1);

    // My Blogs endpoint returns author's posts
    const myBlogsRes = await fetch(`${baseUrl}/api/users/${userAId}/blogs`);
    assert.equal(myBlogsRes.status, 200);
    const myBlogsData = await myBlogsRes.json();
    assert.equal(myBlogsData.blogs.length, 1);

    // Re-add a comment then test cascading deletion of blog + comments
    await fetch(`${baseUrl}/api/comments`, {
      method: 'POST',
      headers: { Cookie: cookieUserB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ blogId: createdBlogId, text: 'Will cascade delete' }),
    });

    // User B cannot delete User A's blog
    const forbiddenDel = await fetch(`${baseUrl}/api/blogs/${createdBlogId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieUserB },
    });
    assert.equal(forbiddenDel.status, 403);

    // User A deletes blog
    const ownerDel = await fetch(`${baseUrl}/api/blogs/${createdBlogId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieUserA },
    });
    assert.equal(ownerDel.status, 200);

    // Verify comments were cleaned up and blog returns 404
    const afterBlog = await fetch(`${baseUrl}/api/blogs/${createdBlogId}`);
    assert.equal(afterBlog.status, 404);
    const afterComments = await fetch(`${baseUrl}/api/comments/${createdBlogId}`);
    const afterCommentsData = await afterComments.json();
    assert.equal(afterCommentsData.comments.length, 0);
  });
});
