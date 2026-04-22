# One-Click Post Creation Design

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Let the user create a new Hexo post template with one click on Windows.

**Architecture:** A small Node.js script generates the markdown file in `source/_posts/`, and a root-level Windows batch file acts as the clickable entrypoint. The script accepts a post title, builds a safe filename, writes standard front matter, and exits with a clear success or failure message.

**Tech Stack:** Node.js, built-in `fs/path`, Windows `.bat`, Hexo content structure.

---

### Task 1: Add the post generator

**Files:**
- Create: `scripts/new-post.js`

**Step 1: Write the failing test**

Create a test that calls the generator with a temporary posts directory and asserts that a markdown file is created with the expected title and template sections.

**Step 2: Run test to verify it fails**

Run: `node --test test/new-post.test.js`
Expected: FAIL because the generator does not exist yet.

**Step 3: Write minimal implementation**

Implement a generator that:
- accepts a title
- writes to `source/_posts/` by default
- prevents overwriting existing files
- writes standard front matter and section headings

**Step 4: Run test to verify it passes**

Run: `node --test test/new-post.test.js`
Expected: PASS.

### Task 2: Add the one-click Windows entrypoint

**Files:**
- Create: `new-post.bat`
- Modify: `package.json`

**Step 1: Add command entrypoints**

Expose the generator via `npm run new -- "Title"` and a double-clickable `new-post.bat` file.

**Step 2: Keep interaction minimal**

The batch file should prompt only once for the title, then call the Node.js generator.

**Step 3: Verify locally**

Run the script manually with a sample title and confirm that a post file is created.

### Task 3: Verify end-to-end behavior

**Files:**
- Test: `test/new-post.test.js`

**Step 1: Run automated verification**

Run: `node --test test/new-post.test.js`

**Step 2: Run manual CLI verification**

Run: `node scripts/new-post.js "Temporary Verification Post"`

**Step 3: Inspect generated file**

Confirm the file exists under `source/_posts/` and contains the expected template.

**Step 4: Clean up verification file**

Remove the temporary verification post after confirming behavior.
