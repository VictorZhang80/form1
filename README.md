# Form 1 Search Authority - Ultra-Thin Edition

A high-performance, ultra-lightweight web application for residential property search authorities. This version is a **unified single-service** Node.js application optimized for minimal file count (~690 files) and high-fidelity PDF output.

## Features

- **Modern UI**: Clean, responsive, and brand-consistent design.
- **Cross-Browser**: Your customers can use **any browser** (Edge, Safari, Chrome, iOS/Android).
- **Smart Browser Detection**: The server automatically detects **Google Chrome or Microsoft Edge** to perform "Ultra-Thin" PDF generation.
- **Ultra-Thin Architecture**: Massive project reduction (85% fewer files) using the local browser engine.

---

## Prerequisites

1. **Node.js**: [Download and Install Node.js](https://nodejs.org/).
2. **Server-Side Browser**: Ensure either **Google Chrome** or **Microsoft Edge** is installed on the hosting server. Our smart detection handles the rest.
3. **Gmail App Password**: 
   - Enable 2-Step Verification on your Gmail account.
   - Create a 16-character [App Password](https://myaccount.google.com/apppasswords).

---

## Quick Start

1. **Navigate to the Project**:
   ```bash
   cd customer_form
   ```

2. **Install Minimal Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Settings**:
   Create a `.env` file in the root directory:
   ```env
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   PORT=3000
   ```

4. **Run the Application**:
   ```bash
   npm start
   ```
   Access the form at **[http://localhost:3000](http://localhost:3000)**.

---

## Project Structure

- **`server.js`**: Unified backend and frontend server. Handles the form submission and triggers the "Ultra-Thin" PDF generation.
- **`app.js`**: Interactive frontend logic (conditional fields, validation, and submission).
- **`index.html` / `styles.css`**: Modernized responsive user interface.
- **`pdf_template.html`**: The formal high-fidelity layout used for the generated PDF record.

---

## Technical Details

- **Port 3000**: Serves all content. No more separate frontend on port 8080.
- **PDF Engine**: Connects to Chrome via the **Chrome DevTools Protocol (CDP)** on Port 9222.
- **Footprint**: Only uses essential libraries (`express`, `chrome-remote-interface`, `nodemailer`, `dotenv`, `cors`).
