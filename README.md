# EvidOnco 

**Clinical Biomarker Intelligence & Validation Platform**

EvidOnco is a specialized AI-powered application designed to assist oncology stakeholders, researchers, and clinicians. It serves as a high-precision intelligence engine, mapping biomarkers to their clinical validation status, trial landscape, and evidential basis.

Powered by **Google's Gemini AI**, EvidOnco provides nuanced, evidence-based responses grounded in a curated knowledge base of clinical trials and publications. It acts as a "Clinical Biomarker Strategist," prioritizing clinical utility and data accuracy.

## Features

-   **Specialized AI Assistant**: Role-plays as a Clinical Biomarker Strategist, avoiding general chatbot responses.
-   **Evidence-Based**: Answers are grounded in the local `onco_knowledge_base.json` to ensure accuracy and minimize hallucinations.
-   **Clinical Trial Navigation**: Provides details on trial phases, status, and locations, often formatted in clear tables.
-   **Publication Citations**: References key papers with PMIDs and validation studies.
-   **Chat-Centric Interface**: A clean, focused chat interface for biomarker queries (Graph visualization currently disabled for a streamlined experience).

## Tech Stack

-   **Backend**: Node.js, Express.js
-   **AI Integration**: Google Generative AI SDK (Gemini)
-   **Frontend**: HTML5, CSS3, Vanilla JavaScript
-   **Data Storage**: JSON-based Knowledge Base

## Prerequisites

Before you begin, ensure you have the following installed:

-   [Node.js](https://nodejs.org/) (v14 or higher recommended)
-   A **Google Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/))

## Installation

1.  **Clone the repository** (or navigate to the project directory):
    ```bash
    cd path/to/Oncograph
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    *   Create a `.env` file in the root directory.
    *   Add your Google Gemini API Key:
        ```env
        GEMINI_API_KEY=your_actual_api_key_here
        ```

## Usage

1.  **Start the Server**:
    ```bash
    npm start
    ```
    You should see:
    ```
    SERVER RUNNING
    Open http://localhost:3000
    Model Configured: gemini-flash-latest
    ```

2.  **Access the Application**:
    *   Open your web browser and navigate to `http://localhost:3000`.

3.  **Interact**:
    *   Type a query like "Show me the clinical validity of T790M" or "What are the resistance mechanisms for Osimertinib?"
    *   Receive detailed, structured responses with tables and citations.

## Project Structure

-   `server.js`: The main Express server handling API requests and communicating with the Gemini API.
-   `public/`: Contains the frontend assets (`index.html`, `style.css`, `app.js`).
-   `agent_instructions.json`: The system prompt defining the AI's persona and response guidelines.
-   `context.txt`: Supplemental medical context provided to the AI.
-   `onco_knowledge_base.json`: The core dataset of biomarkers, trials, and papers used for grounding responses.
-   `.env`: Configuration file for API keys (not committed to version control).
