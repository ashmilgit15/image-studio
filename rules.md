# Vercel Deployment Instructions

This guide provides step-by-step instructions for deploying this web application to Vercel for free. Following these rules will ensure a secure and successful deployment.

---

### 🚨 **IMPORTANT: API Key Security**

**NEVER** commit your API key directly into your code or any file in your Git repository. The code is already set up to read the API key from a secure environment variable (`process.env.API_KEY`). You will configure this variable directly in the Vercel dashboard as instructed below.

If you have accidentally exposed a key, revoke it immediately in your Google AI Studio or Google Cloud Console and generate a new one.

---

### **Prerequisites**

1.  **Vercel Account:** A free account on [Vercel](https://vercel.com).
2.  **Git Provider Account:** An account on GitHub, GitLab, or Bitbucket.
3.  **Git:** Git installed on your local machine.
4.  **Project Files:** The `index.html`, `index.tsx`, and `metadata.json` files for the application.

---

### **Deployment Steps**

#### **Step 1: Push Your Code to a Git Repository**

1.  **Initialize Git:** If you haven't already, open a terminal in your project directory and run:
    ```bash
    git init
    ```

2.  **Add and Commit Files:** Stage and commit all your project files.
    ```bash
    git add index.html index.tsx metadata.json rules.md
    git commit -m "Initial commit of Creative Image Studio app"
    ```

3.  **Create a Repository on GitHub (or other provider):** Go to your Git provider's website, create a new repository, and follow the instructions to push your local repository.
    ```bash
    git remote add origin <your-repository-url>
    git branch -M main
    git push -u origin main
    ```

#### **Step 2: Import Your Project into Vercel**

1.  **Log in to Vercel:** Go to your Vercel dashboard.
2.  **Add New Project:** Click "Add New..." and select "Project".
3.  **Import Git Repository:** Find the repository you just created and click "Import".

#### **Step 3: Configure the Vercel Project**

Vercel is excellent at auto-detection, but for this static project, ensure the settings are correct.

-   **Framework Preset:** Select `Other`.
-   **Build and Output Settings:**
    -   Turn **off** the "Build Command" toggle.
    -   Turn **off** the "Output Directory" toggle.
-   **Install Command:** Leave this disabled or empty.

#### **Step 4: Add the API Key as an Environment Variable**

This is the most critical step for security.

1.  **Navigate to Settings:** In your new Vercel project, go to the "Settings" tab.
2.  **Select Environment Variables:** In the left sidebar, click on "Environment Variables".
3.  **Add the Variable:**
    -   **Name:** `API_KEY`
    -   **Value:** Paste your **new, secure** Google Gemini API key.
    -   **Environments:** Ensure it's available for "Production", "Preview", and "Development".
4.  **Save:** Click "Save".

#### **Step 5: Deploy**

1.  **Go to Deployments:** Navigate to the "Deployments" tab for your project.
2.  **Trigger Deployment:** If a deployment didn't start automatically after importing, you can trigger a new one. Click the triple-dot menu on the latest deployment and select "Redeploy".
3.  **Wait for Completion:** Vercel will build and deploy your application. Once complete, you will be given a public URL (e.g., `your-project-name.vercel.app`).

Your application is now live! The code will automatically use the `API_KEY` you configured in the Vercel dashboard.
